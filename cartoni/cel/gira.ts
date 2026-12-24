// cartoni/cel/gira.ts — gira i cartoni cel, UNA SCENA PER VOLTA, e poi li monta.
//
//   npx tsx cartoni/cel/gira.ts --episodio ep01 --elenco            che scene ci sono, e a che punto sono
//   npx tsx cartoni/cel/gira.ts --episodio ep01 --scena s12         gira una scena (o più: s12,s13; o tutte)
//        [--da 3 --a 6]        solo un ritaglio, in secondi della scena
//        [--larghezza 960]     più piccola e veloce, per guardare
//        [--foglio 12]         niente video: 12 fotogrammi della scena su un foglio
//        [--fermo 9.8]         niente video: un fotogramma solo
//   npx tsx cartoni/cel/gira.ts --episodio ep01 --monta             cuce le scene girate (gira quelle che mancano o sono cambiate)
//        [--scena s12,s13,s14] solo un pezzo dell'episodio, per esempio il minuto montato
//   Con --film si gira l'episodio com'è nel film: senza i titoli e la coda segnati «solo: "episodio"» nel copione
//   (con --monta esce <ep>_film.mp4; si rigirano solo le scene che cambiano). Poi li unisce render/monta.ts --film.
//   Con --peso le figure pesano anche se la regia non lo chiede (`peso: true`): per vedere prima e dopo.
//   Con --terreno le zampe si posano sul terreno del luogo anche se la regia non lo chiede (`terreno: true`; accende anche il peso).
//   Con --inerzia la coda resta indietro negli strappi anche se la regia non lo chiede (`inerzia: true`).
//   npx tsx cartoni/cel/gira.ts --episodio ep01 --zampe [--scena s25]    non gira niente: dice quali zampe scivolano, e quanto (con --peso: dopo la correzione)
//   npx tsx cartoni/cel/gira.ts --episodio ep01 --sonde [--scena s14]    non gira niente: dice dove una figura salta da un disegno all'altro, e le zampe che scivolano di più
//   npx tsx cartoni/cel/gira.ts --prova cartoni/cel/cast/zara/prova.ts   una pagina di prova (con --foglio, --fermo…)
//
// Come funziona: la regia della scena (episodi/<id>/cel/<scena>.ts) si valuta qui e
// diventa una lista di fotogrammi fatti di soli dati; la pagina in Chromium li
// dipinge; ffmpeg li mette in fila. Ogni scena girata porta la sua impronta (dati +
// disegni che usa): se non è cambiato niente non si rigira. L'audio è quello
// dell'episodio (render/suona.ts --narratrice), rifatto solo se cambiano le voci,
// i suoni, la musica o i passi di chi cammina. Tutto finisce in cartoni/out/cel/ (fuori da git).
//
// Fuori dal package.json, come per render/gira.mjs: Playwright con un Chromium
// (PLAYWRIGHT_MODULE, CHROME_PATH se non sono nei posti soliti) e ffmpeg.

import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import type { Versione } from "../motore/didascalie";
import { type Episodio, perVersione } from "../motore/montaggio";
import type { Battute, EpisodioConVoce, Narrazione } from "../motore/voce";
import { conLeVoci } from "../player/cartone";
import { apriChromium } from "../render/gira.mjs";
import type { Appoggi, Fotogramma, Luogo, Molle, Prova, Punti, Pupazzo, Regia } from "./motore/contratti";
import { MEMORIA, type Molli, conInerzia } from "./motore/inerzia";
import { colpi } from "./motore/passi";
import { type Terreno, conPeso, malferme, scivolate, sporgenze } from "./motore/peso";
import { FPS, type Scena, difetti, fotogrammi, scene } from "./motore/ripresa";
import { type Corpi, scatti } from "./motore/sonde";

const RADICE = resolve(__dirname, "../..");
const FUORI = join(RADICE, "cartoni/out/cel");

// --------------------------------------------------------------- argomenti --
const arg = (nome: string): string | undefined => {
  const i = process.argv.indexOf(`--${nome}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const flag = (nome: string) => process.argv.includes(`--${nome}`);
const numero = (nome: string): number | undefined => {
  const v = arg(nome);
  if (v === undefined) return undefined;
  if (!Number.isFinite(Number(v))) throw new Error(`--${nome} vuole un numero, non «${v}»`);
  return Number(v);
};
const LARGA = numero("larghezza") ?? 1920;
const LAVORATORI = Math.max(1, numero("lavoratori") ?? Math.min(4, Math.max(1, availableParallelism() - 1)));

const VERSIONE: Versione = flag("film") ? "film" : "episodio";

const impronta = (...pezzi: string[]) => {
  const h = createHash("sha256");
  for (const p of pezzi) h.update(p).update("\0");
  return h.digest("hex").slice(0, 16);
};
const ffmpeg = (...a: string[]) => execFileSync("ffmpeg", ["-y", "-v", "error", ...a], { stdio: ["ignore", "inherit", "inherit"] });
/** I dati di un fotogramma: numeri corti, così l'impronta non balla sull'ultima cifra. */
const dati = (f: Fotogramma[]): Fotogramma[] =>
  JSON.parse(JSON.stringify(f, (_, v) => (typeof v === "number" ? Math.round(v * 1e5) / 1e5 : v))) as Fotogramma[];

// ---------------------------------------------------------- episodio e regie --
async function conVoci(id: string): Promise<EpisodioConVoce> {
  const cartella = join(RADICE, "cartoni/episodi", id);
  if (!existsSync(join(cartella, "copione.ts"))) throw new Error(`episodio sconosciuto: ${id}`);
  const ep = ((await import(pathToFileURL(join(cartella, "copione.ts")).href)) as { default: Episodio }).default;
  const leggi = <T>(f: string): T | null => (existsSync(join(cartella, "voce", f)) ? (JSON.parse(readFileSync(join(cartella, "voce", f), "utf8")) as T) : null);
  return conLeVoci(ep, leggi<Narrazione>("narrazione.json"), leggi<Battute>("battute.json"));
}
async function episodio(id: string): Promise<{ tutte: Scena[]; diverse: Set<string>; tagliata: boolean }> {
  const epV = await conVoci(id);
  const tutte = scene(perVersione(epV, VERSIONE));
  // le scene che nel film non sono uguali (un titolo in meno, niente coda dopo) si tengono a parte
  const daSolo = new Map(scene(perVersione(epV, "episodio")).map((s) => [s.id, JSON.stringify(s)]));
  return { tutte, diverse: new Set(tutte.filter((s) => daSolo.get(s.id) !== JSON.stringify(s)).map((s) => s.id)), tagliata: tutte.length < epV.inquadrature.length };
}

const fileRegia = (ep: string, scena: string) => join(RADICE, "cartoni/episodi", ep, "cel", `${scena}.ts`);
async function regiaDi(ep: string, s: Scena): Promise<Regia | null> {
  const f = fileRegia(ep, s.id);
  if (!existsSync(f)) return null;
  const { regia } = (await import(pathToFileURL(f).href)) as { regia?: Regia };
  if (!regia) throw new Error(`${relative(RADICE, f)} non esporta «regia»`);
  return regia;
}

// ---------------------------------------------------------------- i disegni --
/** Impacchetta solo i pupazzi, i luoghi e gli inserti che questi fotogrammi usano. */
async function disegni(tutti: Fotogramma[]): Promise<string> {
  // in una dissolvenza si disegna anche il taglio che esce
  const ff = tutti.flatMap((f) => (f.uscente ? [f, f.uscente.quadro] : [f]));
  const nomi = (x: Iterable<string>) => [...new Set(x)].sort();
  const gruppi = [
    { campo: "cast", export: "pupazzo", nomi: nomi(ff.flatMap((f) => f.attori.map((a) => a.chi))), dove: (n: string) => [`cast/${n}/index.ts`] },
    { campo: "luoghi", export: "luogo", nomi: nomi(ff.map((f) => f.luogo)), dove: (n: string) => [`luoghi/${n}/index.ts`] },
    { campo: "inserti", export: "inserto", nomi: nomi(ff.flatMap((f) => f.cose.map((c) => c.tipo))), dove: (n: string) => [`inserti/${n}.ts`, `inserti/${n}/index.ts`] },
  ];
  let testa = `import { monta } from "./motore/cinepresa";\n`;
  const campi = gruppi.map((g) => {
    const voci = g.nomi.map((n, i) => {
      const f = g.dove(n).find((p) => existsSync(join(RADICE, "cartoni/cel", p)));
      if (!f) throw new Error(`manca cartoni/cel/${g.dove(n)[0]} (serve a disegnare «${n}»)`);
      testa += `import { ${g.export} as ${g.campo}${i} } from "./${f}";\n`;
      return `${JSON.stringify(n)}: ${g.campo}${i}`;
    });
    return `${g.campo}: { ${voci.join(", ")} }`;
  });
  const titoli = ff.some((f) => f.titoli);
  if (titoli) testa += `import carattere from "../../public/fonts/fraunces-latin.woff2";\n`;
  const out = await build({
    stdin: { contents: `${testa}monta({ ${campi.join(", ")} } as any${titoli ? ", carattere" : ""});\n`, resolveDir: join(RADICE, "cartoni/cel"), loader: "ts" },
    bundle: true,
    loader: { ".woff2": "dataurl" },
    format: "iife",
    platform: "browser",
    target: "es2022",
    minify: true,
    write: false,
    logLevel: "silent",
  });
  return out.outputFiles[0].text;
}

// ------------------------------------------------------------------ il peso --
/** Le zampe dei personaggi e il terreno dei luoghi di questi fotogrammi, dalle cartelle. */
async function terreno(ff: Fotogramma[]): Promise<Terreno> {
  const T = { piedi: {} as Record<string, Terreno["piedi"][string]>, terra: {} as Record<string, Terreno["terra"][string]>, tratti: {} as Record<string, NonNullable<Terreno["tratti"]>[string]>, orlo: {} as Record<string, NonNullable<Terreno["orlo"]>[string]> };
  const tutti = ff.flatMap((f) => (f.uscente ? [f, f.uscente.quadro] : [f]));
  const carica = async <M>(p: string) => (await import(pathToFileURL(join(RADICE, "cartoni/cel", p)).href)) as M;
  for (const chi of new Set(tutti.flatMap((f) => f.attori.map((a) => a.chi)))) {
    if (!existsSync(join(RADICE, "cartoni/cel/cast", chi, "appoggi.ts"))) continue;
    const { appoggi } = await carica<{ appoggi: Appoggi }>(`cast/${chi}/appoggi.ts`);
    const { pupazzo } = await carica<{ pupazzo: Pupazzo }>(`cast/${chi}/index.ts`);
    T.piedi[chi] = { appoggi, scala: pupazzo.scala };
  }
  for (const l of new Set(tutti.map((f) => f.luogo))) {
    const { luogo } = await carica<{ luogo: Luogo }>(`luoghi/${l}/index.ts`);
    T.terra[l] = (x) => luogo.terra(x);
    T.tratti[l] = luogo.tratti;
    T.orlo[l] = luogo.orlo && ((x) => luogo.orlo!(x));
  }
  return T;
}
/** I punti del corpo di chi li sa dire (`cast/<id>/punti.ts`). */
async function corpi(ff: Fotogramma[]): Promise<Corpi> {
  const C: Record<string, Corpi[string]> = {};
  for (const chi of new Set(ff.flatMap((f) => f.attori.map((a) => a.chi)))) {
    const cartella = join(RADICE, "cartoni/cel/cast", chi);
    if (!existsSync(join(cartella, "punti.ts"))) continue;
    const { punti } = (await import(pathToFileURL(join(cartella, "punti.ts")).href)) as { punti: Punti };
    const { pupazzo } = (await import(pathToFileURL(join(cartella, "index.ts")).href)) as { pupazzo: Pupazzo };
    C[chi] = { punti, scala: pupazzo.scala };
  }
  return C;
}
/** Le parti molli di chi le ha (`cast/<id>/molle.ts`). */
async function molli(ff: Fotogramma[]): Promise<Molli> {
  const M: Record<string, Molli[string]> = {};
  for (const chi of new Set(ff.flatMap((f) => [f, ...(f.uscente ? [f.uscente.quadro] : [])]).flatMap((f) => f.attori.map((a) => a.chi)))) {
    const cartella = join(RADICE, "cartoni/cel/cast", chi);
    if (!existsSync(join(cartella, "molle.ts"))) continue;
    const { molle } = (await import(pathToFileURL(join(cartella, "molle.ts")).href)) as { molle: Molle };
    const { pupazzo } = (await import(pathToFileURL(join(cartella, "index.ts")).href)) as { pupazzo: Pupazzo };
    M[chi] = { molle, scala: pupazzo.scala };
  }
  return M;
}
const PESO = flag("peso");
const INERZIA = flag("inerzia");
const TERRENO = flag("terreno");
/** Nel nome dei file: quello che ha acceso la riga di comando. */
const AGGIUNTE = `${PESO ? "_peso" : ""}${INERZIA ? "_inerzia" : ""}${TERRENO ? "_terreno" : ""}`;
/** La regia, con le zampe sul terreno se lo chiede la riga di comando (e allora anche col peso). */
const colTerreno = (regia: Regia): Regia => (TERRENO ? { ...regia, peso: true, terreno: true } : regia);
/** I fotogrammi da dipingere: fatti dalla regia, e col peso se lo chiede lei o la riga di comando. */
async function daDipingere(sua: Regia, s: Scena, da = 0, a = s.fotogrammi + s.coda): Promise<Fotogramma[]> {
  const regia = colTerreno(sua);
  const pesa = async (da: number) => (PESO || regia.peso ? conPeso(regia, s, await terreno(fotogrammi(regia, s)), da, a) : fotogrammi(regia, s, da, a));
  if (!INERZIA && !regia.inerzia) return dati(await pesa(da));
  // la coda ricorda: per un ritaglio servono anche i fotogrammi appena prima
  const prima = Math.max(0, da - MEMORIA);
  const ff = await pesa(prima);
  return dati(conInerzia(ff, regia, await molli(ff)).slice(da - prima));
}

// ----------------------------------------------------------------- le pagine --
interface Pagina {
  goto(url: string): Promise<unknown>;
  addScriptTag(o: { content: string }): Promise<unknown>;
  evaluate<A, R>(f: (a: A) => R, a: A): Promise<R>;
  close(): Promise<void>;
}
interface Browser {
  newPage(): Promise<Pagina>;
  close(): Promise<void>;
}
/** Un Chromium per lavoratore; la pagina resta aperta finché i disegni sono gli stessi (i fondali si dipingono una volta). */
class Lavoratore {
  private browser?: Browser;
  private pagina?: Pagina;
  private js = "";
  async immagine(js: string, f: Fotogramma, larga: number, etichetta?: string): Promise<Buffer> {
    if (!this.pagina || this.js !== js) {
      this.browser ??= (await apriChromium()) as Browser;
      // la pagina di prima ha in memoria i suoi fondali: se resta aperta, dopo una dozzina di scene la memoria finisce
      await this.pagina?.close();
      this.pagina = await this.browser.newPage();
      await this.pagina.goto("about:blank");
      await this.pagina.addScriptTag({ content: js });
      await this.pagina.evaluate(() => (globalThis as unknown as { CEL: { pronto: Promise<void> } }).CEL.pronto, null);
      this.js = js;
    }
    const url = await this.pagina.evaluate(
      ([f, l, e]) => (globalThis as unknown as { CEL: { immagine(f: unknown, l: number, e?: string): string } }).CEL.immagine(f, l, e ?? undefined),
      [f, larga, etichetta ?? null] as const,
    );
    return Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
  }
  async chiudi(): Promise<void> {
    await this.browser?.close();
  }
}

const squadra = Array.from({ length: LAVORATORI }, () => new Lavoratore());

/** Dipinge i fotogrammi in parallelo, a pezzi contigui, e li mette in un video muto. */
async function video(ff: Fotogramma[], js: string, uscita: string): Promise<void> {
  mkdirSync(dirname(uscita), { recursive: true });
  const tmp = mkdtempSync(join(dirname(uscita), ".pezzi-"));
  try {
    const n = Math.min(LAVORATORI, Math.max(1, Math.ceil(ff.length / 24)));
    const pezzi = await Promise.all(
      squadra.slice(0, n).map(async (l, i) => {
        const file = join(tmp, `${i}.mp4`);
        const p = spawn(
          "ffmpeg",
          ["-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", `${FPS}`, "-i", "-", "-c:v", "libx264", "-crf", "15", "-preset", "veryfast", "-pix_fmt", "yuv420p", file],
          { stdio: ["pipe", "inherit", "inherit"] },
        );
        const fine = new Promise<void>((ok, ko) => p.on("close", (c) => (c ? ko(new Error(`ffmpeg ${c}`)) : ok())));
        try {
          for (const f of ff.slice(Math.floor((ff.length * i) / n), Math.floor((ff.length * (i + 1)) / n))) {
            if (!p.stdin.write(await l.immagine(js, f, LARGA))) await new Promise((r) => p.stdin.once("drain", r));
          }
        } catch (e) {
          // se un disegno si rompe, ffmpeg resterebbe ad aspettare e il comando non finirebbe mai
          fine.catch(() => {});
          p.kill("SIGKILL");
          throw e;
        }
        p.stdin.end();
        await fine;
        return file;
      }),
    );
    writeFileSync(join(tmp, "lista.txt"), pezzi.map((p) => `file '${p}'`).join("\n"));
    ffmpeg("-f", "concat", "-safe", "0", "-i", join(tmp, "lista.txt"), "-c", "copy", join(tmp, "tutto.mp4"));
    renameSync(join(tmp, "tutto.mp4"), uscita);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

/** Un foglio di fotogrammi: 4 per riga, col secondo scritto sopra. */
async function foglio(ff: Fotogramma[], js: string, quanti: number, titolo: string, uscita: string): Promise<void> {
  mkdirSync(dirname(uscita), { recursive: true });
  const scelti = Array.from({ length: quanti }, (_, i) => ff[Math.floor(((i + 0.5) / quanti) * ff.length)]);
  const L = Math.min(LARGA, 640);
  const jpg: Buffer[] = new Array(quanti);
  await Promise.all(
    squadra.slice(0, Math.min(LAVORATORI, quanti)).map(async (l, i, tutti) => {
      for (let k = i; k < quanti; k += tutti.length) jpg[k] = await l.immagine(js, scelti[k], L, `${titolo} ${scelti[k].t.toFixed(1)}s`);
    }),
  );
  const colonne = Math.min(4, quanti);
  execFileSync(
    "ffmpeg",
    ["-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", "1", "-i", "-", "-vf", `tile=${colonne}x${Math.ceil(quanti / colonne)}`, "-frames:v", "1", "-q:v", "3", uscita],
    { input: Buffer.concat(jpg), stdio: ["pipe", "inherit", "inherit"] },
  );
}

// ------------------------------------------------------------------ l'audio --
/** Di chi sono i passi del copione: quel suono è la camminata di Rocco sull'erba (`audio/effetti.ts`). */
const PASSI = { suono: "passi", chi: "rocco", ritmo: 1.7 };
/** Quando toccano terra le zampe, per ogni suono di passi: scena → numero del suono → istanti. */
async function passi(ep: string): Promise<Record<string, Record<string, number[]>>> {
  const out: Record<string, Record<string, number[]>> = {};
  const epV = await conVoci(ep);
  const tutte = scene(epV);
  for (const [n, q] of epV.inquadrature.entries()) {
    const suoi = (q.suoni ?? []).flatMap((x, k) => (x.nome === PASSI.suono ? [{ k, t: x.t, durata: x.durata ?? 1, ritmo: x.ritmo ?? PASSI.ritmo }] : []));
    const regia = suoi.length ? await regiaDi(ep, tutte[n]) : null;
    if (!regia) continue;
    const ff = await daDipingere(regia, tutte[n], 0, tutte[n].fotogrammi);
    const { piedi } = await terreno(ff);
    for (const { k, ...x } of suoi) {
      const c = colpi(x, ff, regia, PASSI.chi, piedi);
      if (c) (out[q.id] ??= {})[k] = c;
    }
  }
  return out;
}
let sonoro: Promise<string> | undefined;
/** Una volta sola per comando: le regie non cambiano mentre si gira. */
const audio = (ep: string): Promise<string> => (sonoro ??= rifaiAudio(ep));
/** La colonna sonora dell'episodio, rifatta solo se cambia qualcosa di quello che si sente. */
async function rifaiAudio(ep: string): Promise<string> {
  const wav = join(FUORI, ep, "audio.wav");
  const file: string[] = [];
  const cammina = (p: string): void => {
    if (!existsSync(p)) return;
    if (statSync(p).isDirectory()) for (const n of readdirSync(p).sort()) cammina(join(p, n));
    else file.push(p);
  };
  for (const p of ["audio", "brani", "motore", "voce", "cast/voci.ts", "render/suona.ts", `episodi/${ep}/copione.ts`, `episodi/${ep}/partitura.ts`, `episodi/${ep}/voce`]) cammina(join(RADICE, "cartoni", p));
  const colpiVeri = JSON.stringify(await passi(ep));
  const chiave = impronta(colpiVeri, ...file.map((f) => relative(RADICE, f) + createHash("sha256").update(readFileSync(f)).digest("hex")));
  if (existsSync(wav) && existsSync(`${wav}.chiave`) && readFileSync(`${wav}.chiave`, "utf8") === chiave) return wav;
  mkdirSync(dirname(wav), { recursive: true });
  const narrata = existsSync(join(RADICE, "cartoni/episodi", ep, "voce/narrazione.json"));
  const filePassi = join(FUORI, ep, "passi.json");
  writeFileSync(filePassi, colpiVeri);
  execFileSync("npx", ["tsx", "cartoni/render/suona.ts", "--episodio", ep, "--uscita", wav, "--passi", filePassi, ...(narrata ? ["--narratrice"] : [])], { cwd: RADICE, stdio: "inherit" });
  writeFileSync(`${wav}.chiave`, chiave);
  return wav;
}
const CODIFICA_AUDIO = ["-c:a", "aac", "-b:a", "192k", "-ar", "48000"];
const LIVELLO = "loudnorm=I=-18:TP=-1.5:LRA=11";

// ------------------------------------------------------------------- girare --
interface Pronta {
  scena: Scena;
  file: string;
}
const cartellaScene = (ep: string, diversa: boolean) => join(FUORI, ep, `scene${diversa ? "_film" : ""}${AGGIUNTE}${LARGA === 1920 ? "" : `_${LARGA}`}`);
async function giraScena(ep: string, s: Scena, regia: Regia, diversa: boolean): Promise<Pronta> {
  const guai = difetti(regia, s);
  if (guai.length) throw new Error(`la regia non torna:\n  ${guai.join("\n  ")}`);
  const ff = await daDipingere(regia, s);
  const js = await disegni(ff);
  const file = join(cartellaScene(ep, diversa), `${s.id}.mp4`);
  const chiave = impronta(js, JSON.stringify(ff));
  if (existsSync(file) && existsSync(`${file}.chiave`) && readFileSync(`${file}.chiave`, "utf8") === chiave) {
    console.log(`${s.id}: già girata, uguale`);
    return { scena: s, file };
  }
  await video(ff, js, file);
  writeFileSync(`${file}.chiave`, chiave);
  console.log(`${s.id}: ${ff.length} fotogrammi → ${relative(RADICE, file)}`);
  return { scena: s, file };
}

/** Cuce scene contigue: stacchi, dissolvenze e neri del copione, e l'audio dell'episodio. */
function monta(wav: string, pronte: Pronta[], intero: boolean, sfumaAudio: boolean, uscita: string): void {
  const primo = pronte[0].scena.primo;
  const filtri: string[] = [];
  let ultimo = "";
  let durata = 0; // fotogrammi montati, senza la coda dell'ultima
  pronte.forEach(({ scena: s }, i) => {
    const dopo = pronte[i + 1]?.scena;
    const neri: string[] = [];
    const nero = (verso: "in" | "out", da: number, n: number) => neri.push(`fade=t=${verso}:start_frame=${da}:nb_frames=${n}`);
    if (i > 0 && s.entrata.tipo === "nero") nero("in", 0, Math.max(1, Math.round(s.entrata.fotogrammi / 2)));
    if (dopo?.entrata.tipo === "nero") {
      const n = Math.max(1, Math.round(dopo.entrata.fotogrammi / 2));
      nero("out", s.fotogrammi - n, n);
    }
    if (intero && i === 0) nero("in", 0, 14);
    if (intero && !dopo) nero("out", s.fotogrammi - 29, 29);
    // la coda serve solo se la scena dopo entra in dissolvenza
    const lunga = s.fotogrammi + (dopo ? s.coda : 0);
    filtri.push(`[${i}:v]trim=end_frame=${lunga},setpts=PTS-STARTPTS,fps=${FPS},settb=1/${FPS}${neri.map((n) => `,${n}`).join("")}[v${i}]`);
    if (i === 0) ultimo = "v0";
    else {
      const x = s.entrata.tipo === "dissolvenza" ? `xfade=transition=fade:duration=${s.entrata.fotogrammi / FPS}:offset=${durata / FPS}` : `concat=n=2:v=1:a=0`;
      filtri.push(`[${ultimo}][v${i}]${x},settb=1/${FPS}[m${i}]`);
      ultimo = `m${i}`;
    }
    durata += s.fotogrammi;
  });
  mkdirSync(dirname(uscita), { recursive: true });
  // se si toglie la coda la musica non è finita: se ne va piano col nero
  const suono = sfumaAudio ? `afade=t=out:st=${durata / FPS - 2}:d=2,${LIVELLO}` : LIVELLO;
  ffmpeg(
    ...pronte.flatMap((p) => ["-i", p.file]),
    "-ss", `${primo / FPS}`, "-t", `${durata / FPS}`, "-i", wav,
    "-filter_complex", filtri.join(";"),
    "-map", `[${ultimo}]`, "-map", `${pronte.length}:a`,
    "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-af", suono, ...CODIFICA_AUDIO, "-movflags", "+faststart", uscita,
  );
  console.log(`montate ${pronte.length} scene, ${(durata / FPS).toFixed(1)}s → ${relative(RADICE, uscita)}`);
}

/** Un ritaglio, un foglio o un fermo: quello che si guarda mentre si lavora. Vero se ha fatto qualcosa. */
async function assaggio(nome: string, s: Scena, regia: Regia, cartella: string, conAudio?: () => Promise<string>): Promise<boolean> {
  const fermo = numero("fermo");
  const quanti = flag("foglio") ? Math.max(1, Math.round(numero("foglio") ?? 12)) : 0;
  nome += AGGIUNTE;
  const ritaglio = arg("da") !== undefined || arg("a") !== undefined;
  if (fermo === undefined && !quanti && !ritaglio) return false;
  const fine = s.fotogrammi / FPS;
  const da = Math.round((fermo ?? numero("da") ?? 0) * FPS);
  const a = fermo !== undefined ? da + 1 : Math.min(s.fotogrammi, Math.round((numero("a") ?? fine) * FPS));
  if (da < 0 || a <= da || a > s.fotogrammi) throw new Error(`${nome} dura ${fine.toFixed(2)}s: il pezzo chiesto non c'è`);
  const ff = await daDipingere(regia, s, da, a);
  const js = await disegni(ff);
  mkdirSync(cartella, { recursive: true });
  let uscita: string;
  if (fermo !== undefined) {
    uscita = join(cartella, `${nome}_${fermo}s.jpg`);
    writeFileSync(uscita, await squadra[0].immagine(js, ff[0], LARGA));
  } else if (quanti) {
    uscita = join(cartella, `${nome}_foglio.jpg`);
    await foglio(ff, js, Math.min(quanti, ff.length), nome, uscita);
  } else {
    uscita = join(cartella, `${nome}_${da / FPS}-${a / FPS}.mp4`);
    await video(ff, js, uscita);
    if (conAudio) unisci(uscita, await conAudio(), (s.primo + da) / FPS, (a - da) / FPS, uscita);
  }
  console.log(`${nome} → ${relative(RADICE, uscita)}`);
  return true;
}

/** Mette l'audio sotto un video già fatto (senza ricodificare l'immagine). */
function unisci(v: string, wav: string, da: number, durata: number, uscita: string): void {
  const tmp = `${uscita}.tmp.mp4`;
  mkdirSync(dirname(uscita), { recursive: true });
  ffmpeg("-i", v, "-ss", `${da}`, "-t", `${durata}`, "-i", wav, "-map", "0:v", "-map", "1:a", "-t", `${durata}`, "-c:v", "copy", "-af", LIVELLO, ...CODIFICA_AUDIO, "-movflags", "+faststart", tmp);
  renameSync(tmp, uscita);
}

/** Dice dove una figura salta da un disegno all'altro e quali zampe scivolano, senza girare. */
async function sonda(s: Scena, regia: Regia): Promise<void> {
  const ff = await daDipingere(regia, s, 0, s.fotogrammi);
  const salti = scatti(ff, regia, await corpi(ff));
  for (const v of salti) console.log(`${s.id}  ${v.t.toFixed(2)}s  ${v.chi} salta: ${v.punto} ${v.px} px${v.voluto ? ` (voluto: ${v.voluto})` : ""}`);
  const T = await terreno(ff);
  const R = colTerreno(regia);
  // con le zampe sul terreno si guarda dove sono disegnate, non dove le voleva il passo
  const via = R.terreno ? [] : scivolate(regia, s, T, PESO || regia.peso, 40);
  for (const v of via) console.log(`${s.id}  ${v.da.toFixed(2)}–${v.a.toFixed(2)}s  ${v.chi} scivola: ${v.zampa} ${v.px} px`);
  const mal = R.terreno ? malferme(ff, R, T) : [];
  for (const v of mal) console.log(`${s.id}  ${v.t.toFixed(2)}s  ${v.chi} ${v.che === "vuoto" ? "regge sul vuoto" : v.che}: ${v.zampa} ${v.px} px`);
  const oltre = sporgenze(ff, R, T);
  for (const v of oltre) console.log(`${s.id}  ${v.t.toFixed(2)}s  ${v.chi} oltre il bordo: ${v.zampa} ${v.px} px`);
  if (!salti.length && !via.length && !mal.length && !oltre.length) console.log(`${s.id}  pulita`);
}

async function main(): Promise<void> {
  const fileProva = arg("prova");
  if (fileProva) {
    const f = resolve(fileProva);
    const { prova } = (await import(pathToFileURL(f).href)) as { prova?: Prova };
    if (!prova) throw new Error(`${fileProva} non esporta «prova»`);
    const nome = relative(join(RADICE, "cartoni/cel"), f).replace(/\.ts$/, "").replace(/[\\/]+/g, "_");
    const n = Math.round(prova.durata * FPS);
    const s: Scena = { id: nome, titolo: nome, inizio: 0, durata: prova.durata, primo: 0, fotogrammi: n, coda: 0, entrata: { tipo: "stacco", fotogrammi: 0 }, voci: [] };
    const cartella = join(FUORI, "prove");
    const guai = difetti(prova.regia, s);
    if (guai.length) throw new Error(`la prova non torna:\n  ${guai.join("\n  ")}`);
    if (flag("sonde")) return sonda(s, prova.regia);
    if (await assaggio(nome, s, prova.regia, cartella)) return;
    const ff = await daDipingere(prova.regia, s);
    await video(ff, await disegni(ff), join(cartella, `${nome}.mp4`));
    console.log(`${nome} → ${relative(RADICE, join(cartella, `${nome}.mp4`))}`);
    return;
  }

  const ep = arg("episodio");
  if (!ep) throw new Error("uso: gira.ts --episodio ep01 (--elenco | --scena s12 | --monta), oppure --prova <file.ts>");
  const { tutte, diverse, tagliata } = await episodio(ep);
  if (flag("elenco")) {
    for (const s of tutte) {
      const girata = existsSync(join(cartellaScene(ep, diverse.has(s.id)), `${s.id}.mp4`));
      console.log(`${s.id.padEnd(5)} ${s.inizio.toFixed(1).padStart(6)}s  ${s.durata.toFixed(1).padStart(5)}s  ${existsSync(fileRegia(ep, s.id)) ? (girata ? "girata" : "regia ") : "—     "}  ${s.titolo}`);
    }
    return;
  }
  const chieste = arg("scena");
  const nomi = !chieste || chieste === "tutte" ? tutte.map((s) => s.id) : chieste.split(",");
  const ignote = nomi.filter((n) => !tutte.some((s) => s.id === n));
  if (ignote.length) throw new Error(`${ep} non ha le scene: ${ignote.join(", ")}`);
  if (flag("zampe")) {
    for (const s of tutte.filter((s) => nomi.includes(s.id))) {
      const regia = await regiaDi(ep, s);
      if (!regia) continue;
      const via = scivolate(regia, s, await terreno(fotogrammi(regia, s)), PESO || regia.peso);
      for (const v of via) console.log(`${s.id}  ${v.chi} ${v.zampa}  ${v.da.toFixed(1)}–${v.a.toFixed(1)}s  ${v.px} px`);
      if (!via.length) console.log(`${s.id}  ferme`);
    }
    return;
  }
  if (flag("sonde")) {
    for (const s of tutte.filter((s) => nomi.includes(s.id))) {
      const regia = await regiaDi(ep, s);
      if (!regia) continue;
      await sonda(s, regia);
    }
    return;
  }
  if (!chieste && !flag("monta")) throw new Error("manca --scena (s12, oppure s12,s13, oppure tutte)");

  const lavoro: { s: Scena; regia: Regia }[] = [];
  const mancano: string[] = [];
  for (const s of tutte.filter((s) => nomi.includes(s.id))) {
    const regia = await regiaDi(ep, s);
    if (regia) lavoro.push({ s, regia });
    else mancano.push(s.id);
  }
  if (mancano.length && (flag("monta") || chieste !== "tutte")) throw new Error(`senza regia: ${mancano.join(", ")} (cartoni/episodi/${ep}/cel/<scena>.ts)`);

  if (!flag("monta")) {
    for (const { s, regia } of lavoro) {
      if (await assaggio(s.id, s, regia, join(FUORI, ep, "assaggi"), () => audio(ep))) continue;
      const p = await giraScena(ep, s, regia, diverse.has(s.id));
      // da guardare con le voci: la scena senza la coda, col suo pezzo di audio
      unisci(p.file, await audio(ep), s.primo / FPS, s.fotogrammi / FPS, join(FUORI, ep, "assaggi", `${s.id}.mp4`));
    }
    return;
  }
  lavoro.forEach(({ s }, i) => {
    const prima = lavoro[i - 1]?.s;
    if (prima && prima.primo + prima.fotogrammi !== s.primo) throw new Error(`tra ${prima.id} e ${s.id} mancano delle scene: si montano solo scene di fila`);
  });
  const pronte: Pronta[] = [];
  for (const { s, regia } of lavoro) pronte.push(await giraScena(ep, s, regia, diverse.has(s.id)));
  const intero = pronte.length === tutte.length;
  const nome = intero ? ep : `${ep}_${pronte[0].scena.id}-${pronte[pronte.length - 1].scena.id}`;
  monta(await audio(ep), pronte, intero, intero && tagliata, join(FUORI, ep, `${nome}${VERSIONE === "film" ? "_film" : ""}${AGGIUNTE}${LARGA === 1920 ? "" : `_${LARGA}`}.mp4`));
}

main()
  .catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => Promise.all(squadra.map((l) => l.chiudi())));
