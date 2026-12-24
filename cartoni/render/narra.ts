// cartoni/render/narra.ts — le voci leggono un episodio (e i provini delle voci).
//
//   npx tsx cartoni/render/narra.ts --episodio ep01 [--chi narratrice,rocco,…] [--solo s05,s06]
//   npx tsx cartoni/render/narra.ts --provini [narratrice|personaggi] [--episodio ep01] [--uscita cartoni/out/provini_voce]
//
// Le voci della saga (cartoni/voce/voce.json): UNA narratrice e UNA voce per
// ogni personaggio. Ognuna è scelta da Ray (poi non si cambia) o ancora da
// scegliere (si usa la sua "provvisoria" e le riprese sono provini).
//
// Registrare un episodio:
// - la narratrice legge la narrazione → episodi/<id>/voce/narrazione.json
// - ogni personaggio con una voce dice le sue battute → episodi/<id>/voce/battute.json
//   (con la bocca: una cifra 0-9 ogni 40 ms, per il pupazzo)
// Le riprese (Opus 48 kHz, una per pezzo) si TENGONO come una registrazione: i
// tempi del cartone dipendono dalla loro durata. `--chi` registra solo alcune
// voci, `--solo` solo alcune inquadrature (il resto delle riprese resta).
// `--riaccorda` rimette le riprese già fatte sugli id nuovi del copione (stesse parole, altre scene),
// senza rileggere, e dice che cosa manca; con --da <cartella> le prende da un'altra voce/.
//
// --provini: per scegliere a orecchio. `narratrice`: la stessa pagina letta
// da tutte le candidate; `personaggi`: le battute di ogni personaggio dette da
// ognuna delle sue voci in prova (voce.json → personaggi.<chi>.provini).
//
// Una persona vera al posto della voce sintetica (la narratrice letta da Ray):
//   --elenco            scrive episodi/<id>/voce/da_leggere.md: i pezzi numerati, da leggere e registrare
//   --importa <cartella>  prende le registrazioni (001.wav, 002.m4a… o s01-0-0.wav), una per pezzo: toglie il
//                       silenzio in testa e in coda e le mette al posto delle riprese, con la loro durata
//                       (i tempi delle scene la seguono). Prima, in voce.json: narratrice.voce = "ray".
//
// Serve: python3 con le librerie del motore di quella voce (vedi leggi_voce.py;
// --python <percorso> per usare un ambiente a parte) e ffmpeg. I modelli stanno fuori dal repo: --modelli <cartella> o PIPER_VOCI,
// altrimenti ~/.cache/rocco-zara/voci (li scarica la prima volta).

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import type { Episodio } from "../motore/montaggio";
import { type Battute, type DaNarrare, type DaRecitare, type Narrazione, type ProfiloVoce, type Ripresa, daNarrare, daRecitare, impronta } from "../motore/voce";
import { RADICE, STORIA, USCITA, carica, ilFilm, leVoci, parte } from "./storia";

/** Chi parla e come: le legge main() dalla storia. */
let VOCI: Record<string, ProfiloVoce> = {};
const arg = (nome: string, def?: string) => {
  const i = process.argv.indexOf(`--${nome}`);
  return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : def;
};
const flag = (nome: string) => process.argv.includes(`--${nome}`);

interface Candidata {
  descrizione: string;
  motore: "piper" | "kokoro" | "sibilia" | "qwen" | "persona";
  /** Piper: il nome del modello; Kokoro: il nome della voce; Qwen: «modello@riferimento» (cartoni/voce/riferimenti) */
  modello: string;
  /** 1 = il passo della voce; di più = più lenta */
  lentezza: number;
  variazione?: number;
  cadenza?: number;
  /** semitoni: più acuta e più piccola (positivo) o più grave e più grande (negativo) */
  tono?: number;
  /** (kokoro) le voci in più di un coro: dicono le stesse parole, un poco sfasate (ep04, la Gente delle Rive) */
  coro?: { modello: string; tono?: number; lentezza?: number; ritardo?: number; vol?: number }[];
  licenza: string;
}
interface Ruolo {
  stato: "da-scegliere" | "scelta";
  voce: string | null;
  provvisoria?: string;
  provini?: string[];
}
interface VociSaga {
  narratrice: Ruolo;
  personaggi: Record<string, Ruolo>;
  candidate: Record<string, Candidata>;
  /** come le voci sintetiche leggono certe parole (le didascalie non cambiano) */
  pronuncia?: Record<string, string>;
}

/** Il dizionario di pronuncia della saga (voce.json → pronuncia). */
let PRONUNCIA: Record<string, string> = {};

/** La voce che un ruolo usa adesso: la scelta, o la provvisoria. */
const voceDi = (r: Ruolo): string | undefined => r.voce ?? r.provvisoria;

/**
 * Il testo come lo deve leggere la voce: trattini → pause (o sospensione in
 * fondo), una chiusa alla fine, e le parole del dizionario di pronuncia.
 */
export function perLaVoce(testo: string, pronuncia: Record<string, string> = PRONUNCIA): string {
  let s = testo.replace(/\s*[—–]\s*$/, "…").replace(/\s*[—–]\s*/g, ", ").replace(/\s+/g, " ").trim();
  for (const [parola, come] of Object.entries(pronuncia)) {
    if (parola.startsWith("_")) continue;
    s = s.replace(new RegExp(`(?<![A-Za-zÀ-ÿ])${parola}(?![A-Za-zÀ-ÿ])`, "gi"), (m) => (m[0] === m[0].toUpperCase() ? come[0].toUpperCase() + come.slice(1) : come));
  }
  s = s.replace(/^[,;:.\s]+/, "");
  if (!/[.!?…:;,]$/.test(s)) s += ".";
  return s.replace(/,$/, ".");
}

/** Il testo per una candidata: i motori che sanno l'italiano da soli non usano il dizionario di pronuncia, e vogliono la maiuscola. */
function testoPer(c: Candidata, testo: string): string {
  if (c.motore !== "sibilia" && c.motore !== "qwen") return perLaVoce(testo);
  const s = perLaVoce(testo, {});
  return s[0].toUpperCase() + s.slice(1);
}

interface Letto {
  durata: number;
  sr: number;
  bocca: string;
}

/** Le registrazioni di una persona vera: ogni pezzo dal suo file, per numero (001) o per nome (s01-0-0). */
function importa(pezzi: { testo: string; file: string; numero?: number }[]): Map<string, Letto> {
  const da = arg("importa");
  if (!da) throw new Error("questa voce è una persona: serve --importa <cartella con le registrazioni>");
  const file = readdirSync(da).filter((f) => /\.(wav|m4a|mp3|ogg|flac|aac|opus)$/i.test(f));
  const nome = (f: string) => f.replace(/\.[^.]+$/, "");
  const trovati = pezzi.map((p) => {
    const chiave = basename(p.file, ".wav");
    return file.filter((f) => nome(f) === chiave || (p.numero !== undefined && /^\d+$/.test(nome(f)) && Number(nome(f)) === p.numero));
  });
  const guai = pezzi.flatMap((p, i) => (trovati[i].length === 1 ? [] : [`${trovati[i].length ? "più file per" : "manca"} ${p.numero ?? ""} ${basename(p.file, ".wav")}: «${p.testo}»`]));
  if (guai.length) throw new Error(`registrazioni da sistemare in ${da}:\n  ${guai.join("\n  ")}`);
  const letti = new Map<string, Letto>();
  const sr = 48000;
  // il silenzio si toglie in testa e, girando la ripresa, in coda; ne resta un filo
  const rifila = "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.1";
  pezzi.forEach((p, i) => {
    ffmpeg("-i", join(da, trovati[i][0]), "-ac", "1", "-ar", String(sr), "-af", `highpass=f=70,${rifila},areverse,${rifila},areverse`, "-c:a", "pcm_s16le", "-bitexact", p.file);
    const durata = (statSync(p.file).size - 44) / 2 / sr;
    if (durata < 0.2) throw new Error(`${trovati[i][0]}: non si sente una voce (dopo aver tolto il silenzio resta ${durata.toFixed(2)} s)`);
    letti.set(p.file, { durata: Math.round(durata * 1000) / 1000, sr, bocca: "" });
  });
  return letti;
}

/** L'elenco dei pezzi che legge la narratrice, per chi li registra a voce. */
function elenco(ep: Episodio, cartella: string): void {
  const f = join(cartella, "narrazione.json");
  const ora: Narrazione | null = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null;
  const righe = daNarrare(ep, VOCI).map((p, i) => {
    const d = ora?.clip[p.chiave]?.durata;
    return `| ${String(i + 1).padStart(3, "0")} | ${nomeFile(p.chiave)} | ${p.testo.replace(/\|/g, "\\|")}${p.pensiero ? " *(pensato, più piano)*" : ""} | ${d ? d.toFixed(1).replace(".", ",") : ""} |`;
  });
  const uscita = join(cartella, "da_leggere.md");
  writeFileSync(
    uscita,
    `# ${ep.id}: i pezzi da leggere per la narratrice

Un file per pezzo, col numero come nome (\`001.wav\`, \`002.m4a\`…); va bene ogni formato comune, meglio WAV a 48 kHz.
Stanza silenziosa e senza eco, sempre la stessa distanza dal microfono, niente musica né effetti. Il silenzio
prima e dopo si toglie da solo. Il passo è libero, lento e morbido: i secondi sono quelli della voce di oggi, solo per
orientarsi, e le scene si allungano o si accorciano sulla lettura nuova.

Poi: in \`cartoni/voce/voce.json\` la \`voce\` della narratrice diventa \`ray\`, e
\`npx tsx cartoni/render/narra.ts --episodio ${ep.id} --chi narratrice --importa <cartella>\`.
Questo elenco si rifà con \`npx tsx cartoni/render/narra.ts --episodio ${ep.id} --elenco\`.

| N. | Pezzo | Testo | Oggi (s) |
|---|---|---|---|
${righe.join("\n")}
`,
  );
  console.log(`→ ${uscita} (${righe.length} pezzi)`);
}

/** Fa leggere dei pezzi a una candidata: un WAV per pezzo, con durata, frequenza e bocca. */
function leggi(c: Candidata, pezzi: { testo: string; file: string; lentezza?: number; numero?: number }[]): Map<string, Letto> {
  if (c.motore === "persona") return importa(pezzi);
  const modelli = resolve(arg("modelli", process.env.PIPER_VOCI ?? join(homedir(), ".cache/rocco-zara/voci"))!);
  const tmp = mkdtempSync(join(tmpdir(), "voce-"));
  const lavoro = join(tmp, "lavoro.json");
  writeFileSync(
    lavoro,
    JSON.stringify({ motore: c.motore, modello: c.modello, modelli, lentezza: c.lentezza, variazione: c.variazione ?? 0.6, cadenza: c.cadenza ?? 0.7, tono: c.tono ?? 0, ...(c.coro ? { coro: c.coro } : {}), pezzi }),
  );
  const out = execFileSync(arg("python", "python3")!, [join(RADICE, "cartoni/render/leggi_voce.py"), lavoro], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
    maxBuffer: 1 << 26,
  });
  rmSync(tmp, { recursive: true, force: true });
  const letti = new Map<string, Letto>();
  for (const riga of out.split("\n").filter((x) => x.startsWith("{"))) {
    const r = JSON.parse(riga) as Letto & { file: string };
    letti.set(r.file, { durata: r.durata, sr: r.sr, bocca: r.bocca });
  }
  return letti;
}

const ffmpeg = (...a: string[]) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a]);
const opus = (wav: string, file: string) => ffmpeg("-i", wav, "-ac", "1", "-ar", "48000", "-c:a", "libopus", "-b:a", "56k", file);
const nomeFile = (chiave: string) => chiave.replace(/\//g, "-");

async function episodio(id: string): Promise<Episodio> {
  return (await carica<{ default: Episodio }>(`episodi/${id}/copione.ts`)).default;
}

function candidata(saga: VociSaga, id: string | undefined, ruolo: string): Candidata & { id: string } {
  if (!id) throw new Error(`${ruolo}: nessuna voce (né scelta né provvisoria) in cartoni/voce/voce.json`);
  const c = saga.candidate[id];
  if (!c) throw new Error(`${ruolo}: voce sconosciuta «${id}»`);
  return { ...c, id };
}

/** La narratrice legge la narrazione dell'episodio. */
function registraNarrazione(saga: VociSaga, ep: Episodio, cartella: string, solo?: string[]): void {
  const r = saga.narratrice;
  const c = candidata(saga, voceDi(r), "narratrice");
  const registro = join(cartella, "narrazione.json");
  const prima: Narrazione | null = existsSync(registro) ? JSON.parse(readFileSync(registro, "utf8")) : null;
  if (solo && prima && prima.voce !== c.id) throw new Error(`le altre riprese della narrazione sono di «${prima.voce}»: rifalle tutte (senza --solo)`);
  if (solo && prima && prima.impronta !== impronta(c)) throw new Error(`le altre riprese della narrazione sono fatte con impostazioni diverse di «${c.id}»: rifalle tutte (senza --solo), se no la voce cambia a metà episodio`);
  const tutti: DaNarrare[] = daNarrare(ep, VOCI);
  const pezzi = tutti.filter((p) => !solo || solo.includes(p.q));
  const tmp = mkdtempSync(join(tmpdir(), "riprese-"));
  console.log(`narratrice: ${pezzi.length} pezzi letti da «${c.id}»…`);
  const letti = leggi(c, pezzi.map((p) => ({ testo: testoPer(c, p.testo), file: join(tmp, nomeFile(p.chiave) + ".wav"), lentezza: p.pensiero ? c.lentezza * 1.06 : undefined, numero: tutti.indexOf(p) + 1 })));
  const clip: Record<string, Ripresa> = solo && prima ? { ...prima.clip } : {};
  for (const p of pezzi) {
    const wav = join(tmp, nomeFile(p.chiave) + ".wav");
    const file = nomeFile(p.chiave) + ".ogg";
    opus(wav, join(cartella, file));
    clip[p.chiave] = { testo: p.testo, durata: letti.get(wav)?.durata ?? 0, file };
  }
  rmSync(tmp, { recursive: true, force: true });
  const n: Narrazione = { voce: c.id, stato: r.stato === "scelta" ? "definitiva" : "provino", impronta: impronta(c), clip };
  writeFileSync(registro, JSON.stringify(n, null, 1) + "\n");
  console.log(`→ ${registro} (${Object.keys(clip).length} riprese, stato: ${n.stato})`);
}

/** I personaggi dicono le loro battute, ognuno con la sua voce. */
function registraBattute(saga: VociSaga, ep: Episodio, cartella: string, chi: string[] | undefined, solo?: string[]): void {
  const registro = join(cartella, "battute.json");
  const prima: Battute | null = existsSync(registro) ? JSON.parse(readFileSync(registro, "utf8")) : null;
  const tutte: DaRecitare[] = daRecitare(ep, VOCI);
  const personaggi = [...new Set(tutte.map((b) => b.chi))].filter((p) => !chi || chi.includes(p));
  const b: Battute = { voci: { ...(prima?.voci ?? {}) }, clip: { ...(prima?.clip ?? {}) } };
  for (const p of personaggi) {
    const r = saga.personaggi[p];
    if (!r || !voceDi(r)) {
      console.warn(`⚠ ${p}: nessuna voce in voce.json → resta in grammelot`);
      continue;
    }
    const c = candidata(saga, voceDi(r), p);
    if (c.motore === "persona") throw new Error(`${p}: le registrazioni di una persona per ora valgono solo per la narratrice (qui serve anche la bocca)`);
    const sue = tutte.filter((x) => x.chi === p && (!solo || solo.includes(x.q)));
    if (solo && prima?.voci[p] && prima.voci[p].voce !== c.id) throw new Error(`le altre battute di ${p} sono di «${prima.voci[p].voce}»: rifalle tutte (senza --solo)`);
    if (solo && prima?.voci[p] && prima.voci[p].impronta !== impronta(c)) throw new Error(`le altre battute di ${p} sono fatte con impostazioni diverse di «${c.id}»: rifalle tutte (senza --solo)`);
    // cambiando voce, le vecchie riprese di questo personaggio non valgono più
    if (!solo) for (const [k, v] of Object.entries(b.clip)) if (v.chi === p) delete b.clip[k];
    const tmp = mkdtempSync(join(tmpdir(), "battute-"));
    console.log(`${p}: ${sue.length} battute dette da «${c.id}»…`);
    const letti = leggi(c, sue.map((x) => ({ testo: testoPer(c, x.testo), file: join(tmp, nomeFile(x.chiave) + ".wav") })));
    for (const x of sue) {
      const wav = join(tmp, nomeFile(x.chiave) + ".wav");
      const file = nomeFile(x.chiave) + ".ogg";
      opus(wav, join(cartella, file));
      const l = letti.get(wav);
      b.clip[x.chiave] = { chi: p, voce: c.id, testo: x.testo, durata: l?.durata ?? 0, file, bocca: l?.bocca ?? "" };
    }
    rmSync(tmp, { recursive: true, force: true });
    b.voci[p] = { voce: c.id, stato: r.stato === "scelta" ? "definitiva" : "provino", impronta: impronta(c) };
  }
  writeFileSync(registro, JSON.stringify(b, null, 1) + "\n");
  console.log(`→ ${registro} (${Object.keys(b.clip).length} battute: ${Object.entries(b.voci).map(([k, v]) => `${k}=${v.voce} (${v.stato})`).join(", ")})`);
}

/** In fila, con un respiro tra un pezzo e l'altro, in un file da ascoltare. */
function inFila(pezzi: string[], sr: number, uscita: string, tmp: string): void {
  const pausa = join(tmp, "pausa.wav");
  ffmpeg("-f", "lavfi", "-i", `anullsrc=r=${sr}:cl=mono`, "-t", "0.7", "-c:a", "pcm_s16le", pausa);
  const lista = join(tmp, "lista.txt");
  writeFileSync(lista, pezzi.map((f) => `file '${f}'\nfile '${pausa}'`).join("\n"));
  ffmpeg("-f", "concat", "-safe", "0", "-i", lista, "-ac", "1", "-ar", "44100", "-c:a", "aac", "-b:a", "128k", uscita);
}

/** I provini: per la narratrice, o per ogni personaggio. */
async function provini(saga: VociSaga, quali: string): Promise<void> {
  const id = arg("episodio") ?? parte(await ilFilm())[0];
  const uscita = resolve(arg("uscita") ?? join(USCITA, "provini_voce"));
  mkdirSync(uscita, { recursive: true });
  const ep = await episodio(id);
  if (quali !== "personaggi") {
    // la stessa pagina (l'inizio dell'episodio) per tutte le candidate che leggono
    const pagina = daNarrare(ep, VOCI).slice(0, 9);
    for (const [nome, c] of Object.entries(saga.candidate)) {
      if (c.motore === "persona") continue;
      const tmp = mkdtempSync(join(tmpdir(), "provino-"));
      const pezzi = pagina.map((p, k) => ({ testo: testoPer(c, p.testo), file: join(tmp, `${String(k).padStart(2, "0")}.wav`), lentezza: p.pensiero ? c.lentezza * 1.06 : undefined }));
      const letti = leggi(c, pezzi);
      inFila(pezzi.map((p) => p.file), letti.get(pezzi[0].file)?.sr ?? 22050, join(uscita, `narratrice_${nome}.m4a`), tmp);
      rmSync(tmp, { recursive: true, force: true });
      console.log(`provino narratrice «${nome}» → ${join(uscita, `narratrice_${nome}.m4a`)}`);
    }
  }
  if (quali !== "narratrice") {
    // ogni personaggio: le sue battute, da ognuna delle sue voci in prova
    const tutte = daRecitare(ep, VOCI);
    for (const [p, r] of Object.entries(saga.personaggi)) {
      const sue = tutte.filter((x) => x.chi === p);
      if (!sue.length) continue;
      for (const nome of r.provini ?? [voceDi(r)!]) {
        const c = candidata(saga, nome, p);
        const tmp = mkdtempSync(join(tmpdir(), "provino-"));
        const pezzi = sue.map((x, k) => ({ testo: testoPer(c, x.testo), file: join(tmp, `${String(k).padStart(2, "0")}.wav`) }));
        const letti = leggi(c, pezzi);
        const file = join(uscita, `${p}_${nome}.m4a`);
        inFila(pezzi.map((x) => x.file), letti.get(pezzi[0].file)?.sr ?? 24000, file, tmp);
        rmSync(tmp, { recursive: true, force: true });
        console.log(`provino ${p} «${nome}» (${c.descrizione}) → ${file}`);
      }
    }
  }
}

/**
 * Rimette le riprese già fatte sulle chiavi del copione di adesso, senza rileggere niente: serve quando
 * cambiano gli id delle scene o l'ordine delle didascalie ma non le parole. Una ripresa vale per lo stesso
 * testo detto dalla stessa voce. `da` è la cartella da cui prenderle (se manca, quella dell'episodio).
 * Restituisce i pezzi rimasti senza ripresa.
 */
function riaccorda(ep: Episodio, cartella: string, da: string): string[] {
  const mancano: string[] = [];
  const nuovi = new Map<string, Buffer>();
  const vecchi = new Set<string>();
  const sposta = <C extends Ripresa>(clip: Record<string, C>, pezzi: { chiave: string; testo: string; chi?: string }[], chiDi: (c: C) => string | undefined): Record<string, C> => {
    const libere = Object.values(clip);
    const messe: Record<string, C> = {};
    for (const p of pezzi) {
      const uguale = (c: C) => c.testo === p.testo && chiDi(c) === p.chi;
      const i = libere.findIndex(uguale);
      // la stessa frase detta due volte può usare la stessa ripresa
      const c = i >= 0 ? libere.splice(i, 1)[0] : Object.values(clip).find(uguale);
      if (!c) {
        mancano.push(`${p.chiave} (${p.chi ?? "narratrice"}): «${p.testo}»`);
        continue;
      }
      const file = nomeFile(p.chiave) + ".ogg";
      nuovi.set(file, readFileSync(join(da, c.file)));
      messe[p.chiave] = { ...c, file };
    }
    return messe;
  };
  const leggiRegistro = <T>(cart: string, nome: string): T | null => (existsSync(join(cart, nome)) ? JSON.parse(readFileSync(join(cart, nome), "utf8")) : null);
  for (const nome of ["narrazione.json", "battute.json"]) {
    const r = leggiRegistro<{ clip: Record<string, Ripresa> }>(cartella, nome);
    for (const c of Object.values(r?.clip ?? {})) vecchi.add(c.file);
  }
  const n = leggiRegistro<Narrazione>(da, "narrazione.json");
  const b = leggiRegistro<Battute>(da, "battute.json");
  if (n) n.clip = sposta(n.clip, daNarrare(ep, VOCI).map(({ chiave, testo }) => ({ chiave, testo })), () => undefined);
  if (b) b.clip = sposta(b.clip, daRecitare(ep, VOCI).map(({ chiave, testo, chi }) => ({ chiave, testo, chi })), (c) => c.chi);
  // prima si tolgono le vecchie, poi si scrivono le nuove: i nomi si possono incrociare
  for (const f of vecchi) rmSync(join(cartella, f), { force: true });
  for (const [f, dati] of nuovi) writeFileSync(join(cartella, f), dati);
  for (const [nome, r] of [["narrazione.json", n], ["battute.json", b]] as const) {
    if (r) writeFileSync(join(cartella, nome), JSON.stringify(r, null, 1) + "\n");
    else rmSync(join(cartella, nome), { force: true });
  }
  console.log(`→ ${cartella}: ${nuovi.size} riprese al loro posto, ${mancano.length} da registrare`);
  for (const m of mancano) console.log(`  manca ${m}`);
  return mancano;
}

async function main(): Promise<void> {
  const saga = JSON.parse(readFileSync(join(STORIA, "voce/voce.json"), "utf8")) as VociSaga;
  VOCI = await leVoci();
  PRONUNCIA = saga.pronuncia ?? {};
  if (flag("provini")) {
    await provini(saga, arg("provini", "tutti")!);
    return;
  }
  const id = arg("episodio");
  if (!id) throw new Error("manca --episodio");
  const ep = await episodio(id);
  const cartella = join(STORIA, "episodi", id, "voce");
  mkdirSync(cartella, { recursive: true });
  if (flag("elenco")) {
    elenco(ep, cartella);
    return;
  }
  if (flag("riaccorda")) {
    riaccorda(ep, cartella, arg("da") ?? cartella);
    return;
  }
  const solo = arg("solo")?.split(",");
  const chi = arg("chi")?.split(",");
  if (!chi || chi.includes("narratrice")) registraNarrazione(saga, ep, cartella, solo);
  const personaggi = chi?.filter((c) => c !== "narratrice");
  if (!chi || personaggi!.length) registraBattute(saga, ep, cartella, personaggi, solo);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
