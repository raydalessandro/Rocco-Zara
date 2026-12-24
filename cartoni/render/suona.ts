// cartoni/render/suona.ts — scrive la colonna sonora di un episodio in WAV.
//
//   npx tsx cartoni/render/suona.ts --episodio ep01 [--narratrice] [--grammelot] [--uscita cartoni/out/ep01.wav] [--storia cartella]
//
// Musica (episodi/<id>/partitura.ts), effetti e ambiente dal copione; i
// personaggi con le loro voci registrate (episodi/<id>/voce/battute.json, se
// c'è — altrimenti, o con --grammelot, in grammelot); con --narratrice le
// riprese della voce narrante (voce/narrazione.json). Per leggere le riprese
// serve ffmpeg.
// Con --passi <file.json> (lo scrive cel/gira.ts) i passi suonano quando le zampe toccano terra:
// { "s09": { "0": [0.1, 0.62, …] } } sono i colpi del primo suono di s09.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { colonna, wav } from "../audio/colonna";
import { postiDeiBrani, postiDelleSezioni, suonaBrani } from "../audio/brani";
import { battute } from "../audio/grammelot";
import { CALORE_BASE, type Calore, riprese } from "../audio/narratrice";
import type { Musica } from "../audio/partitura";
import { Bus, SR } from "../audio/sintesi";
import { durata, type Episodio } from "../motore/montaggio";
import { type Battute, type Narrazione, conVoce } from "../motore/voce";
import { STORIA, USCITA, carica, iBrani, leVoci } from "./storia";

const arg = (nome: string, def?: string) => {
  const i = process.argv.indexOf(`--${nome}`);
  return i >= 0 ? process.argv[i + 1] : def;
};
const flag = (nome: string) => process.argv.includes(`--${nome}`);

/** Legge un brano (stereo, a 48 kHz). */
function leggiStereo(file: string): [Float32Array, Float32Array] {
  const buf = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-map", "0:a", "-f", "f32le", "-ac", "2", "-ar", String(SR), "-"], { maxBuffer: 1 << 30 });
  const x = new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  const l = new Float32Array(x.length / 2);
  const r = new Float32Array(x.length / 2);
  for (let i = 0; i < l.length; i++) {
    l[i] = x[2 * i];
    r[i] = x[2 * i + 1];
  }
  return [l, r];
}

/** Legge una ripresa (qualunque formato ffmpeg capisca) come campioni mono a 48 kHz. */
function leggiRipresa(file: string): Float32Array {
  const buf = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-ac", "1", "-ar", String(SR), "-"], { maxBuffer: 1 << 28 });
  return new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

async function main(): Promise<void> {
  const id = arg("episodio");
  if (!id) throw new Error("uso: suona.ts --episodio ep01 [--narratrice] [--uscita file.wav]");
  const cartella = join(STORIA, "episodi", id);
  const VOCI = await leVoci();
  const ep = (await carica<{ default: Episodio }>(`episodi/${id}/copione.ts`)).default;
  const musica = (await carica<{ default: Musica }>(`episodi/${id}/partitura.ts`)).default;
  const conNarratrice = flag("narratrice");
  const fileBattute = join(cartella, "voce/battute.json");
  const bat: Battute | null = !flag("grammelot") && existsSync(fileBattute) ? (JSON.parse(readFileSync(fileBattute, "utf8")) as Battute) : null;
  const uscita = resolve(arg("uscita") ?? join(USCITA, `${id}${conNarratrice ? "_narrato" : ""}.wav`));
  let narr: Narrazione | null = null;
  if (conNarratrice) {
    const f = join(cartella, "voce/narrazione.json");
    if (!existsSync(f)) throw new Error(`nessuna ripresa della narratrice: manca ${f} (npx tsx cartoni/render/narra.ts --episodio ${id})`);
    narr = JSON.parse(readFileSync(f, "utf8")) as Narrazione;
  }
  const t0 = Date.now();
  const epV = conVoce(ep, { voci: VOCI, narrazione: narr, battute: bat });
  if (epV.senzaRipresa.length) console.warn(`⚠ ${epV.senzaRipresa.length} pezzi di narrazione senza ripresa (restano solo scritti):\n  ${epV.senzaRipresa.join("\n  ")}`);
  if (epV.senzaRegistrazione.length) console.warn(`⚠ ${epV.senzaRegistrazione.length} battute senza registrazione (dette in grammelot):\n  ${epV.senzaRegistrazione.join("\n  ")}`);
  const passi = arg("passi") ? (JSON.parse(readFileSync(arg("passi")!, "utf8")) as Record<string, Record<string, number[]>>) : {};
  epV.inquadrature = epV.inquadrature.map((q) => (passi[q.id] ? { ...q, suoni: q.suoni?.map((s, n) => ({ ...s, colpi: passi[q.id][n] ?? s.colpi })) } : q));
  const voci = new Bus(durata(epV) + 3);
  battute(voci, epV.voci, VOCI);
  const file = new Map<string, Float32Array>();
  for (const e of epV.voci) {
    if (e.clip && !file.has(e.clip.file)) file.set(e.clip.file, leggiRipresa(join(cartella, "voce", e.clip.file)));
  }
  if (file.size) {
    const saga = JSON.parse(readFileSync(join(STORIA, "voce/voce.json"), "utf8")) as {
      calore?: Calore;
      candidate: Record<string, { calore?: Partial<Calore> }>;
    };
    // la voce che narra può volere il suo calore e il suo timbro
    const suo = narr ? saga.candidate[narr.voce]?.calore : undefined;
    riprese(voci, epV.voci, file, { ...CALORE_BASE, ...saga.calore, ...suo }, VOCI);
  }
  // i brani registrati che l'episodio usa: nelle inquadrature e nella partitura
  let braniBus: Bus | undefined;
  const reg = iBrani();
  const posti = [...postiDeiBrani(epV, reg), ...postiDelleSezioni(epV, musica.sezioni ?? [], reg)];
  if (posti.length) {
    const audio = new Map<string, [Float32Array, Float32Array]>();
    for (const p of posti) if (!audio.has(p.id)) audio.set(p.id, leggiStereo(join(STORIA, "brani", reg[p.id].file)));
    braniBus = new Bus(durata(epV) + 3);
    suonaBrani(braniBus, posti, audio);
  }
  if (epV.fuoriTempo.length) console.warn(`⚠ la storia rallenterebbe sotto un brano:\n  ${epV.fuoriTempo.join("\n  ")}`);
  const bus = colonna(epV, { musica, voci: { bus: voci, parlato: epV.voci }, brani: braniBus });
  mkdirSync(dirname(uscita), { recursive: true });
  writeFileSync(uscita, wav(bus));
  const registrate = epV.voci.filter((v) => v.tipo === "battuta" && v.clip).length;
  const grammelot = epV.voci.filter((v) => v.tipo === "battuta" && v.piano).length;
  const narrN = epV.voci.filter((v) => v.tipo === "narrazione").length;
  console.log(`colonna sonora: ${(bus.n / SR).toFixed(1)}s · ${registrate} battute registrate · ${grammelot} in grammelot · ${narrN} pezzi narrati → ${uscita} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
