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
//   Più episodi insieme: --episodio ep01,ep02 oppure ep01-ep12.
//   --deposito <cartella>   le scene girate si cercano e si lasciano anche lì: una cartella che vedono più macchine
//   --parte 2/4             gira solo la sua parte delle scene, la seconda di quattro (con --monta: dei suoi episodi)
//   --confronta             se sono cambiati i disegni ma non i dati, guarda due fotogrammi al secondo: se l'immagine è uguale non rigira
//   --lavoratori 3          quante scene insieme (se non si dice: una per processore)
//   npx tsx cartoni/cel/gira.ts --episodio ep01 --zampe [--scena s25]    non gira niente: dice quali zampe scivolano, e quanto (con --peso: dopo la correzione)
//   npx tsx cartoni/cel/gira.ts --episodio ep01 --sonde [--scena s14]    non gira niente: dice dove una figura salta da un disegno all'altro, e le zampe che scivolano di più
//   npx tsx cartoni/cel/gira.ts --episodio ep09 --scena s16 --dipinte   la versione a strati, anche se c'è quella sul set (episodi/<id>/volume/)
//   npx tsx cartoni/cel/gira.ts --episodio ep01 --controlla [--scena s14]  non dipinge niente: fa i conti di ogni scena e dice se si può girare, con la sua impronta
//   npx tsx cartoni/cel/gira.ts --episodio ep01 --misura 24 [--scena s23] [--contro <cartella>]   non fa video: quanto costa un fotogramma, e
//                           se è uguale, byte per byte, a quello di una misura di prima (la cartella che ha lasciato, copiata da parte)
//   --storia <cartella>     gira un altro film: la cartella coi suoi disegni e i suoi episodi (render/storia.ts)
//   npx tsx cartoni/cel/gira.ts --prova cartoni/cel/cast/zara/prova.ts   una pagina di prova (con --foglio, --fermo…)
//
// Come funziona: la regia della scena (episodi/<id>/cel/<scena>.ts) si valuta qui e
// diventa una lista di fotogrammi fatti di soli dati; la pagina in Chromium li
// dipinge; ffmpeg li mette in fila. Ogni scena girata porta la sua impronta (dati +
// disegni che usa): se non è cambiato niente non si rigira, e se il comando si ferma si riparte da dov'era
// (officina.ts). Al montaggio ogni scena si codifica una volta sola, col passaggio da quella prima. L'audio è quello
// dell'episodio (render/suona.ts --narratrice), rifatto solo se cambiano le voci,
// i suoni, la musica o i passi di chi cammina. Tutto finisce in cartoni/out/cel/ (fuori da git).
//
// Fuori dal package.json, come per render/gira.mjs: Playwright con un Chromium
// (PLAYWRIGHT_MODULE, CHROME_PATH se non sono nei posti soliti) e ffmpeg.

import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import type { Versione } from "../motore/didascalie";
import { type Episodio, perVersione } from "../motore/montaggio";
import { type Battute, type EpisodioConVoce, type Narrazione, conVoce } from "../motore/voce";
import { CON_STORIA, RADICE, STORIA, USCITA, carica, ilFilm, leVoci } from "../render/storia";
import type { Appoggi, Fotogramma, Luogo, Molle, Prova, Punti, Pupazzo, Regia } from "./motore/contratti";
import { MEMORIA, type Molli, conInerzia } from "./motore/inerzia";
import { colpi } from "./motore/passi";
import { type Terreno, conPeso, malferme, scivolate, sporgenze } from "./motore/peso";
import { FPS, type Scena, difetti, fotogrammi, scene } from "./motore/ripresa";
import { type Corpi, scatti } from "./motore/sonde";
import type { Quadro3D } from "./set/proietta";
import { Lavoratore, type Lavoro, accosta, copia, ffmpeg, giraTutte, inFila, lancia, leggiImpronta, quantiLavoratori, scriviImpronta, spartisci, uguale } from "./officina";

const FUORI = join(USCITA, "cel");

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
const LAVORATORI = Math.max(1, numero("lavoratori") ?? quantiLavoratori());
const DEPOSITO = arg("deposito") && resolve(arg("deposito")!);

const VERSIONE: Versione = flag("film") ? "film" : "episodio";

const impronta = (...pezzi: string[]) => {
  const h = createHash("sha256");
  for (const p of pezzi) h.update(p).update("\0");
  return h.digest("hex").slice(0, 16);
};
/** I dati di un fotogramma: numeri corti, così l'impronta non balla sull'ultima cifra. */
const dati = (f: Fotogramma[]): Fotogramma[] =>
  JSON.parse(JSON.stringify(f, (_, v) => (typeof v === "number" ? Math.round(v * 1e5) / 1e5 : v))) as Fotogramma[];

// ---------------------------------------------------------- episodio e regie --
async function conVoci(id: string): Promise<EpisodioConVoce> {
  const cartella = join(STORIA, "episodi", id);
  if (!existsSync(join(cartella, "copione.ts"))) throw new Error(`episodio sconosciuto: ${id}`);
  const ep = (await carica<{ default: Episodio }>(`episodi/${id}/copione.ts`)).default;
  const leggi = <T>(f: string): T | null => (existsSync(join(cartella, "voce", f)) ? (JSON.parse(readFileSync(join(cartella, "voce", f), "utf8")) as T) : null);
  return conVoce(ep, { voci: await leVoci(), narrazione: leggi<Narrazione>("narrazione.json"), battute: leggi<Battute>("battute.json") });
}
async function episodio(id: string): Promise<{ tutte: Scena[]; diverse: Set<string>; tagliata: boolean }> {
  const epV = await conVoci(id);
  const tutte = scene(perVersione(epV, VERSIONE));
  // le scene che nel film non sono uguali (un titolo in meno, niente coda dopo) si tengono a parte
  const daSolo = new Map(scene(perVersione(epV, "episodio")).map((s) => [s.id, JSON.stringify(s)]));
  return { tutte, diverse: new Set(tutte.filter((s) => daSolo.get(s.id) !== JSON.stringify(s)).map((s) => s.id)), tagliata: tutte.length < epV.inquadrature.length };
}

/** La regia di una scena: quella sul set (volume/), se c'è; se no, o con --dipinte, quella a strati (cel/). */
const fileRegia = (ep: string, scena: string): string => {
  const dove = (d: string) => join(STORIA, "episodi", ep, d, `${scena}.ts`);
  return !flag("dipinte") && existsSync(dove("volume")) ? dove("volume") : dove("cel");
};
async function regiaDi(ep: string, s: Scena): Promise<Regia | null> {
  const f = fileRegia(ep, s.id);
  if (!existsSync(f)) return null;
  const { regia } = (await import(pathToFileURL(f).href)) as { regia?: Regia };
  if (!regia) throw new Error(`${relative(RADICE, f)} non esporta «regia»`);
  return regia;
}

// ---------------------------------------------------------------- i disegni --
/** Il file di un luogo: della storia, o uno di prova (`prove/luoghi/`), che è del motore e vale per tutte. */
const delLuogo = (id: string, file: string): string => {
  const [suo, diProva] = [join(STORIA, "cel/luoghi", id, file), join(RADICE, "cartoni/cel/prove/luoghi", id, file)];
  return !existsSync(suo) && existsSync(diProva) ? diProva : suo;
};
/** Impacchetta solo i pupazzi, i luoghi e gli inserti che questi fotogrammi usano. */
async function disegni(tutti: Fotogramma[]): Promise<string> {
  // in una dissolvenza si disegna anche il taglio che esce
  const ff = tutti.flatMap((f) => (f.uscente ? [f, f.uscente.quadro] : [f]));
  const nomi = (x: Iterable<string>) => [...new Set(x)].sort();
  const cose = ff.flatMap((f) => f.cose);
  // il set a 360 gradi è del motore: gli si passano i luoghi in volume che servono (luoghi/<id>/mondo.ts)
  const delSet = (tipo: string) => tipo === "giro_dietro" || tipo === "giro_davanti";
  const suoi = cose.filter((c) => delSet(c.tipo));
  const mondi = nomi(suoi.flatMap((c) => (c.dati ? [(c.dati as Quadro3D).luogo] : [])));
  const gruppi = [
    { campo: "cast", export: "pupazzo", nomi: nomi(ff.flatMap((f) => f.attori.map((a) => a.chi))), dove: (n: string) => [`cast/${n}/index.ts`] },
    { campo: "luoghi", export: "luogo", nomi: nomi(ff.map((f) => f.luogo)), dove: (n: string) => [`luoghi/${n}/index.ts`], comune: (n: string) => `cartoni/cel/prove/luoghi/${n}/index.ts` },
    { campo: "inserti", export: "inserto", nomi: nomi(cose.map((c) => c.tipo).filter((t) => !delSet(t))), dove: (n: string) => [`inserti/${n}.ts`, `inserti/${n}/index.ts`], comune: (n: string) => `cartoni/cel/vita/inserti/${n}.ts` },
  ];
  let testa = `import { monta } from "./motore/cinepresa";\n`;
  if (suoi.length) {
    testa += `import { fondo } from "./set/fondo";\n`;
    mondi.forEach((m, i) => {
      const f = delLuogo(m, "mondo.ts");
      if (!existsSync(f)) throw new Error(`manca ${relative(RADICE, f)}: «${m}» non è un luogo in volume`);
      testa += `import { mondo as mondo${i} } from ${JSON.stringify(f)};\n`;
    });
  }
  const campi = gruppi.map((g) => {
    const voci = g.nomi.map((n, i) => {
      // prima quello della storia; la vita dietro le scene e i luoghi di prova sono del motore, per tutte
      const f = [...g.dove(n).map((p) => join(STORIA, "cel", p)), ...(g.comune ? [join(RADICE, g.comune(n))] : [])].find(existsSync);
      if (!f) throw new Error(`manca ${relative(RADICE, join(STORIA, "cel", g.dove(n)[0]))} (serve a disegnare «${n}»)`);
      testa += `import { ${g.export} as ${g.campo}${i} } from ${JSON.stringify(f)};\n`;
      return `${JSON.stringify(n)}: ${g.campo}${i}`;
    });
    if (g.campo === "inserti" && suoi.length) voci.push(`...fondo({ ${mondi.map((m, i) => `${JSON.stringify(m)}: mondo${i}`).join(", ")} })`);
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
  const T: { [K in keyof Terreno]-?: { -readonly [chi in string]: NonNullable<Terreno[K]>[string] } } = { piedi: {}, terra: {}, tratti: {}, orlo: {} };
  const tutti = ff.flatMap((f) => (f.uscente ? [f, f.uscente.quadro] : [f]));
  for (const chi of new Set(tutti.flatMap((f) => f.attori.map((a) => a.chi)))) {
    if (!existsSync(join(STORIA, "cel/cast", chi, "appoggi.ts"))) continue;
    const { appoggi } = await carica<{ appoggi: Appoggi }>(`cel/cast/${chi}/appoggi.ts`);
    const { pupazzo } = await carica<{ pupazzo: Pupazzo }>(`cel/cast/${chi}/index.ts`);
    T.piedi[chi] = { appoggi, scala: pupazzo.scala };
  }
  for (const l of new Set(tutti.map((f) => f.luogo))) {
    const { luogo } = (await import(pathToFileURL(delLuogo(l, "index.ts")).href)) as { luogo: Luogo };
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
    if (!existsSync(join(STORIA, "cel/cast", chi, "punti.ts"))) continue;
    const { punti } = await carica<{ punti: Punti }>(`cel/cast/${chi}/punti.ts`);
    const { pupazzo } = await carica<{ pupazzo: Pupazzo }>(`cel/cast/${chi}/index.ts`);
    C[chi] = { punti, scala: pupazzo.scala };
  }
  return C;
}
/** Le parti molli di chi le ha (`cast/<id>/molle.ts`). */
async function molli(ff: Fotogramma[]): Promise<Molli> {
  const M: Record<string, Molli[string]> = {};
  for (const chi of new Set(ff.flatMap((f) => [f, ...(f.uscente ? [f.uscente.quadro] : [])]).flatMap((f) => f.attori.map((a) => a.chi)))) {
    if (!existsSync(join(STORIA, "cel/cast", chi, "molle.ts"))) continue;
    const { molle } = await carica<{ molle: Molle }>(`cel/cast/${chi}/molle.ts`);
    const { pupazzo } = await carica<{ pupazzo: Pupazzo }>(`cel/cast/${chi}/index.ts`);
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

const squadra = Array.from({ length: LAVORATORI }, () => new Lavoratore());

/** Dipinge i fotogrammi in un video muto. */
async function video(ff: Fotogramma[], js: string, uscita: string): Promise<void> {
  mkdirSync(dirname(uscita), { recursive: true });
  const rotte = await giraTutte([{ nome: basename(uscita), peso: ff.length, prepara: async () => ({ js, ff, chiave: impronta(js, JSON.stringify(ff)), uscita }) }], LARGA, LAVORATORI, () => {});
  for (const e of rotte.values()) throw e;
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
  await lancia(
    "ffmpeg",
    ["-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", "1", "-i", "-", "-vf", `tile=${colonne}x${Math.ceil(quanti / colonne)}`, "-frames:v", "1", "-q:v", "3", uscita],
    { dentro: Buffer.concat(jpg) },
  );
}

// ------------------------------------------------------------------ l'audio --
/** Quando toccano terra le zampe, per ogni suono di passi: scena → numero del suono → istanti. */
async function passi(ep: string): Promise<Record<string, Record<string, number[]>>> {
  const out: Record<string, Record<string, number[]>> = {};
  // di chi è il suono dei passi lo dice il film
  const { passi: PASSI } = await ilFilm();
  if (!PASSI) return out;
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
const sonori = new Map<string, Promise<string>>();
/** Una volta sola per comando: le regie non cambiano mentre si gira. */
const audio = (ep: string): Promise<string> => {
  let a = sonori.get(ep);
  if (!a) sonori.set(ep, (a = rifaiAudio(ep)));
  return a;
};
/** La colonna sonora dell'episodio, rifatta solo se cambia qualcosa di quello che si sente. */
async function rifaiAudio(ep: string): Promise<string> {
  const wav = join(FUORI, ep, "audio.wav");
  const file: string[] = [];
  const cammina = (p: string): void => {
    if (!existsSync(p)) return;
    if (statSync(p).isDirectory()) for (const n of readdirSync(p).sort()) cammina(join(p, n));
    else file.push(p);
  };
  for (const p of ["audio", "brani", "motore", "voce", "cast/voci.ts", "render/suona.ts", `episodi/${ep}/copione.ts`, `episodi/${ep}/partitura.ts`, `episodi/${ep}/voce`]) cammina(join(["audio", "motore", "render/suona.ts"].includes(p) ? join(RADICE, "cartoni") : STORIA, p));
  const colpiVeri = JSON.stringify(await passi(ep));
  const chiave = impronta(colpiVeri, ...file.map((f) => relative(RADICE, f) + createHash("sha256").update(readFileSync(f)).digest("hex")));
  if (existsSync(wav) && existsSync(`${wav}.chiave`) && readFileSync(`${wav}.chiave`, "utf8") === chiave) return wav;
  mkdirSync(dirname(wav), { recursive: true });
  const narrata = existsSync(join(STORIA, "episodi", ep, "voce/narrazione.json"));
  const filePassi = join(FUORI, ep, "passi.json");
  writeFileSync(filePassi, colpiVeri);
  await lancia("npx", ["tsx", "cartoni/render/suona.ts", "--episodio", ep, "--uscita", wav, "--passi", filePassi, ...(narrata ? ["--narratrice"] : []), ...CON_STORIA], { cwd: RADICE });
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
/** Una scena di un episodio, con la sua regia. */
interface Girabile {
  ep: string;
  s: Scena;
  regia: Regia;
  file: string;
}
const cartellaScene = (ep: string, diversa: boolean) => join(ep, `scene${diversa ? "_film" : ""}${AGGIUNTE}${LARGA === 1920 ? "" : `_${LARGA}`}`);
const fileScena = (ep: string, s: Scena, diversa: boolean) => join(cartellaScene(ep, diversa), `${s.id}.mp4`);

/** Il lavoro di una scena: niente se è già girata uguale, qui o nel deposito. */
function lavoroDi({ ep, s, regia, file }: Girabile, nome: string, fatta?: () => Promise<void>): Lavoro {
  const uscita = join(FUORI, file);
  const fuori = DEPOSITO && join(DEPOSITO, "scene", file);
  let datiSoli = "";
  return {
    nome,
    peso: s.fotogrammi + s.coda,
    async prepara(l) {
      const guai = difetti(regia, s);
      if (guai.length) throw new Error(`la regia non torna:\n  ${guai.join("\n  ")}`);
      const ff = await daDipingere(regia, s);
      const js = await disegni(ff);
      const scritti = JSON.stringify(ff);
      const chiave = impronta(js, scritti);
      datiSoli = impronta(scritti);
      const nelDeposito = fuori ? leggiImpronta(fuori) : null;
      if (leggiImpronta(uscita)?.chiave !== chiave && nelDeposito?.chiave === chiave) copia(fuori!, uscita);
      let qui = leggiImpronta(uscita);
      if (flag("confronta") && qui?.chiave !== chiave) {
        if (!qui && nelDeposito) {
          copia(fuori!, uscita);
          qui = leggiImpronta(uscita);
        }
        // un video di prima che si tenessero i dati a parte non dice se sono cambiati: decide l'immagine
        if (qui && (qui.dati ?? datiSoli) === datiSoli && (await uguale(l, uscita, { js, ff }, LARGA))) {
          scriviImpronta(uscita, chiave, datiSoli);
          qui = leggiImpronta(uscita);
        }
      }
      if (qui?.chiave !== chiave) {
        // il video vecchio non vale più da adesso: se ci si ferma a metà nessuno lo scambia per buono
        rmSync(`${uscita}.chiave`, { force: true });
        return { js, ff, chiave, uscita };
      }
      if (fuori && nelDeposito?.chiave !== chiave) copia(uscita, fuori);
      return null;
    },
    async fatta(r) {
      if (r) {
        scriviImpronta(uscita, r.chiave, datiSoli);
        if (fuori) copia(uscita, fuori);
      }
      await fatta?.();
    },
  };
}

/** I filtri di un tratto montato: la scena, coi suoi neri, e sopra all'inizio la coda di quella prima se si entra in dissolvenza. */
function tratto(pronte: readonly Pronta[], i: number, intero: boolean): { file: string[]; filtri: string } {
  const { scena: s, file } = pronte[i];
  const prima = pronte[i - 1];
  const dopo = pronte[i + 1]?.scena;
  const neri: string[] = [];
  const nero = (verso: "in" | "out", da: number, n: number) => neri.push(`,fade=t=${verso}:start_frame=${da}:nb_frames=${n}`);
  if (prima && s.entrata.tipo === "nero") nero("in", 0, Math.max(1, Math.round(s.entrata.fotogrammi / 2)));
  if (dopo?.entrata.tipo === "nero") {
    const n = Math.max(1, Math.round(dopo.entrata.fotogrammi / 2));
    nero("out", s.fotogrammi - n, n);
  }
  if (intero && !prima) nero("in", 0, 14);
  if (intero && !dopo) nero("out", s.fotogrammi - 29, 29);
  const corpo = `trim=end_frame=${s.fotogrammi},setpts=PTS-STARTPTS,fps=${FPS},settb=1/${FPS}${neri.join("")}`;
  if (!prima || s.entrata.tipo !== "dissolvenza") return { file: [file], filtri: `[0:v]${corpo}[v]` };
  const da = prima.scena.fotogrammi;
  const lunga = s.entrata.fotogrammi;
  return {
    file: [prima.file, file],
    filtri: `[0:v]trim=start_frame=${da}:end_frame=${da + lunga},setpts=PTS-STARTPTS,fps=${FPS},settb=1/${FPS}[a];[1:v]${corpo}[b];[a][b]xfade=transition=fade:duration=${lunga / FPS}:offset=0,settb=1/${FPS}[v]`,
  };
}

/**
 * Cuce scene contigue: stacchi, dissolvenze e neri del copione, e l'audio dell'episodio. Ogni scena si codifica
 * per conto suo, più d'una insieme, e resta da parte: se ne cambia una si ricodificano solo lei e i suoi passaggi.
 */
async function monta(wav: string, pronte: Pronta[], intero: boolean, sfumaAudio: boolean, uscita: string): Promise<void> {
  const primo = pronte[0].scena.primo;
  const durata = pronte.reduce((n, p) => n + p.scena.fotogrammi, 0); // senza la coda dell'ultima
  const cartella = `${uscita.replace(/\.mp4$/, "")}_tratti`;
  mkdirSync(cartella, { recursive: true });
  // se si toglie la coda la musica non è finita: se ne va piano col nero
  const suono = sfumaAudio ? `afade=t=out:st=${durata / FPS - 2}:d=2,${LIVELLO}` : LIVELLO;
  const voce = join(cartella, "audio.m4a");
  const [tratti] = await Promise.all([
    inFila(pronte, LAVORATORI, async (p, i) => {
      const { file, filtri } = tratto(pronte, i, intero);
      // con questo disegno "medium" ci mette il triplo e non si vede meglio
      const codifica = ["-c:v", "libx264", "-crf", "16", "-preset", "veryfast", "-threads", "3", "-pix_fmt", "yuv420p"];
      const chiave = impronta(filtri, ...codifica, ...file.map((f) => leggiImpronta(f)?.chiave ?? ""));
      const t = join(cartella, `${p.scena.id}.mp4`);
      if (leggiImpronta(t)?.chiave === chiave) return t;
      rmSync(`${t}.chiave`, { force: true });
      await ffmpeg(...file.flatMap((f) => ["-i", f]), "-filter_complex", filtri, "-map", "[v]", ...codifica, t);
      scriviImpronta(t, chiave);
      return t;
    }),
    ffmpeg("-ss", `${primo / FPS}`, "-t", `${durata / FPS}`, "-i", wav, "-af", suono, ...CODIFICA_AUDIO, voce),
  ]);
  const muto = join(cartella, "muto.mp4");
  await accosta(tratti, muto);
  await ffmpeg("-i", muto, "-i", voce, "-map", "0:v", "-map", "1:a", "-c", "copy", "-movflags", "+faststart", `${uscita}.tmp.mp4`);
  renameSync(`${uscita}.tmp.mp4`, uscita);
  rmSync(muto);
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
    if (conAudio) await unisci(uscita, await conAudio(), (s.primo + da) / FPS, (a - da) / FPS, uscita);
  }
  console.log(`${nome} → ${relative(RADICE, uscita)}`);
  return true;
}

/** Mette l'audio sotto un video già fatto (senza ricodificare l'immagine). */
async function unisci(v: string, wav: string, da: number, durata: number, uscita: string): Promise<void> {
  const tmp = `${uscita}.tmp.mp4`;
  mkdirSync(dirname(uscita), { recursive: true });
  await ffmpeg("-i", v, "-ss", `${da}`, "-t", `${durata}`, "-i", wav, "-map", "0:v", "-map", "1:a", "-t", `${durata}`, "-c:v", "copy", "-af", LIVELLO, ...CODIFICA_AUDIO, "-movflags", "+faststart", tmp);
  renameSync(tmp, uscita);
}

/** Quanti fotogrammi di fila in ogni gruppo di una misura: quello che si tiene da un fotogramma all'altro si vede solo di fila. */
const DI_FILA = 8;
/** I millisecondi da quando è partito il comando: si misura chi disegna, i disegni non lo sanno. */
const orologio = () => process.uptime() * 1000;
/** Quanto costa un fotogramma della scena, con un lavoratore solo; e se l'immagine è quella di una misura di prima. */
async function misura(ep: string, s: Scena, regia: Regia): Promise<void> {
  const tutti = await daDipingere(regia, s, 0, s.fotogrammi);
  const js = await disegni(tutti);
  const gruppi = Math.max(1, Math.round((numero("misura") ?? 24) / DI_FILA));
  const scelti = [...new Set(Array.from({ length: gruppi }, (_, g) => Math.max(0, Math.floor(((g + 0.5) / gruppi) * tutti.length - DI_FILA / 2))).flatMap((da) => Array.from({ length: DI_FILA }, (_, i) => da + i)))].filter((i) => i < tutti.length);
  const cartella = join(FUORI, "misure", `${ep}_${s.id}${AGGIUNTE}_${LARGA}`);
  rmSync(cartella, { recursive: true, force: true });
  mkdirSync(cartella, { recursive: true });
  // per chi vuole guardarci dentro con un profilo
  writeFileSync(join(cartella, "disegni.js"), js);
  writeFileSync(join(cartella, "fotogrammi.json"), JSON.stringify(scelti.map((i) => tutti[i])));
  const l = new Lavoratore();
  const contro = arg("contro") && join(resolve(arg("contro")!), basename(cartella));
  try {
    const t0 = orologio();
    await l.immagine(js, tutti[scelti[0]], LARGA); // apre Chromium e dipinge i fondali: si conta a parte
    const apre = orologio() - t0;
    const tempi: number[] = [];
    const diversi: string[] = [];
    for (const i of scelti) {
      const t = orologio();
      const jpg = await l.immagine(js, tutti[i], LARGA);
      tempi.push(orologio() - t);
      const file = `${String(i).padStart(5, "0")}.jpg`;
      writeFileSync(join(cartella, file), jpg);
      if (contro && !(existsSync(join(contro, file)) && readFileSync(join(contro, file)).equals(jpg))) diversi.push(file);
    }
    // lo stesso fotogramma dopo un altro taglio: se cambia, sotto traspare quello di prima, e due lavoratori danno due scene diverse
    const sporchi: number[] = [];
    for (let g = gruppi - 1; g >= 0; g--) {
      const i = scelti[Math.min(g * DI_FILA, scelti.length - 1)];
      if (!(await l.immagine(js, tutti[i], LARGA)).equals(readFileSync(join(cartella, `${String(i).padStart(5, "0")}.jpg`)))) sporchi.push(i);
    }
    const mediano = [...tempi].sort((a, b) => a - b)[Math.floor(tempi.length / 2)];
    const media = tempi.reduce((a, b) => a + b, 0) / tempi.length;
    const esito = contro ? (diversi.length ? `  DIVERSI ${diversi.length} su ${scelti.length}: ${diversi.slice(0, 4).join(" ")}` : `  uguali ${scelti.length} su ${scelti.length}`) : "";
    console.log(`${ep} ${s.id}  ${media.toFixed(0)} ms a fotogramma (mediana ${mediano.toFixed(0)}, massimo ${Math.max(...tempi).toFixed(0)}), ${(apre / 1000).toFixed(1)} s per cominciare${esito}${sporchi.length ? `  RESTA QUALCOSA DEL FOTOGRAMMA PRIMA: ${sporchi.join(" ")}` : ""}`);
    if (diversi.length || sporchi.length) process.exitCode = 1;
  } finally {
    await l.chiudi();
  }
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
    // una prova del motore si chiama allo stesso modo in ogni storia
    const casa = [join(STORIA, "cel"), join(RADICE, "cartoni/cel")].find((d) => f.startsWith(`${d}/`)) ?? RADICE;
    const nome = relative(casa, f).replace(/\.ts$/, "").replace(/[\\/]+/g, "_");
    const n = Math.round(prova.durata * FPS);
    const s: Scena = { id: nome, titolo: nome, inizio: 0, durata: prova.durata, primo: 0, fotogrammi: n, coda: 0, entrata: { tipo: "stacco", fotogrammi: 0 }, voci: [] };
    const cartella = join(FUORI, "prove");
    const guai = difetti(prova.regia, s);
    if (guai.length) throw new Error(`la prova non torna:\n  ${guai.join("\n  ")}`);
    if (flag("sonde")) return sonda(s, prova.regia);
    if (await assaggio(nome, s, prova.regia, cartella)) return;
    const ff = await daDipingere(prova.regia, s);
    if (flag("controlla")) return console.log(`${nome}  ${n} fotogrammi  ${impronta(await disegni(ff), JSON.stringify(dati(ff)))}`);
    await video(ff, await disegni(ff), join(cartella, `${nome}.mp4`));
    console.log(`${nome} → ${relative(RADICE, join(cartella, `${nome}.mp4`))}`);
    return;
  }

  const chiesti = arg("episodio");
  if (!chiesti) throw new Error("uso: gira.ts --episodio ep01 (--elenco | --scena s12 | --monta), oppure --prova <file.ts>");
  const eps = episodi(chiesti);
  if (eps.length === 1 && (await guarda(eps[0]))) return;
  await produci(eps);
}

/** «ep01», «ep01,ep03» o «ep01-ep12». */
function episodi(chiesti: string): string[] {
  return chiesti.split(",").flatMap((x) => {
    const m = x.match(/^ep(\d+)-ep(\d+)$/);
    if (!m) return [x];
    return Array.from({ length: Number(m[2]) - Number(m[1]) + 1 }, (_, i) => `ep${String(Number(m[1]) + i).padStart(2, "0")}`);
  });
}
/** Gli id delle scene chieste con --scena (se non si dice, tutte). */
function scelte(ep: string, tutte: Scena[]): Scena[] {
  const chieste = arg("scena");
  if (!chieste || chieste === "tutte") return tutte;
  const nomi = chieste.split(",");
  const ignote = nomi.filter((n) => !tutte.some((s) => s.id === n));
  if (ignote.length) throw new Error(`${ep} non ha le scene: ${ignote.join(", ")}`);
  return tutte.filter((s) => nomi.includes(s.id));
}

/** Quello che si chiede di un episodio senza girarlo: l'elenco, le sonde, un foglio. Vero se ha fatto qualcosa. */
async function guarda(ep: string): Promise<boolean> {
  const { tutte, diverse } = await episodio(ep);
  if (flag("elenco")) {
    for (const s of tutte) {
      const girata = existsSync(join(FUORI, fileScena(ep, s, diverse.has(s.id))));
      console.log(`${s.id.padEnd(5)} ${s.inizio.toFixed(1).padStart(6)}s  ${s.durata.toFixed(1).padStart(5)}s  ${existsSync(fileRegia(ep, s.id)) ? (girata ? "girata" : "regia ") : "—     "}  ${s.titolo}`);
    }
    return true;
  }
  const mie = scelte(ep, tutte);
  if (flag("controlla")) {
    let rotte = 0;
    for (const s of mie) {
      const regia = await regiaDi(ep, s);
      const guai = regia ? difetti(regia, s) : ["manca la regia"];
      if (guai.length) {
        rotte++;
        console.log(`${ep} ${s.id}  ${guai.join("; ")}`);
        continue;
      }
      const ff = await daDipingere(regia!, s);
      console.log(`${ep} ${s.id}  ${ff.length} fotogrammi  ${impronta(await disegni(ff), JSON.stringify(ff))}`);
    }
    if (rotte) throw new Error(`${ep}: ${rotte} scene non si possono girare`);
    return true;
  }
  if (flag("misura")) {
    for (const s of mie) {
      const regia = await regiaDi(ep, s);
      if (regia) await misura(ep, s, regia);
    }
    return true;
  }
  if (flag("zampe") || flag("sonde")) {
    for (const s of mie) {
      const regia = await regiaDi(ep, s);
      if (!regia) continue;
      if (flag("sonde")) {
        await sonda(s, regia);
        continue;
      }
      const via = scivolate(regia, s, await terreno(fotogrammi(regia, s)), PESO || regia.peso);
      for (const v of via) console.log(`${s.id}  ${v.chi} ${v.zampa}  ${v.da.toFixed(1)}–${v.a.toFixed(1)}s  ${v.px} px`);
      if (!via.length) console.log(`${s.id}  ferme`);
    }
    return true;
  }
  if (flag("monta") || !["fermo", "foglio", "da", "a"].some(flag)) return false;
  if (!arg("scena")) throw new Error("manca --scena (s12, oppure s12,s13, oppure tutte)");
  for (const s of mie) {
    const regia = await regiaDi(ep, s);
    if (regia) await assaggio(s.id, s, regia, join(FUORI, ep, "assaggi"), () => audio(ep));
    else if (arg("scena") !== "tutte") throw new Error(`senza regia: ${s.id} (cartoni/episodi/${ep}/cel/<scena>.ts)`);
  }
  return true;
}

/** Gira le scene, di uno o più episodi insieme, e con --monta li cuce. */
async function produci(eps: string[]): Promise<void> {
  const montare = flag("monta");
  if (!arg("scena") && !montare) throw new Error("manca --scena (s12, oppure s12,s13, oppure tutte)");
  if (eps.length > 1 && arg("scena") && arg("scena") !== "tutte") throw new Error("con più episodi si gira tutto: --scena tutte, o --monta");
  const parte = arg("parte")?.split("/").map(Number);
  const mia = <T>(cose: T[], pesa: (c: T) => number): T[] => (parte ? spartisci(cose.map(pesa), parte[0], parte[1]).map((i) => cose[i]) : cose);

  let film: { ep: string; intero: boolean; tagliata: boolean; scene: Girabile[] }[] = [];
  const mancano: string[] = [];
  for (const ep of eps) {
    const { tutte, diverse, tagliata } = await episodio(ep);
    const lista: Girabile[] = [];
    for (const s of scelte(ep, tutte)) {
      const regia = await regiaDi(ep, s);
      if (regia) lista.push({ ep, s, regia, file: fileScena(ep, s, diverse.has(s.id)) });
      else mancano.push(`${ep} ${s.id}`);
    }
    film.push({ ep, intero: lista.length === tutte.length, tagliata, scene: lista });
  }
  if (mancano.length && (montare || arg("scena") !== "tutte")) throw new Error(`senza regia: ${mancano.join(", ")} (cartoni/episodi/<ep>/cel/<scena>.ts)`);
  if (mancano.length) console.log(`senza regia, si saltano: ${mancano.join(", ")}`);
  const lunga = (g: Girabile) => g.s.fotogrammi + g.s.coda;
  if (montare) film = mia(film, (f) => f.scene.reduce((n, g) => n + lunga(g), 0));
  const scene = film.flatMap((f) => f.scene);
  const daGirare = montare ? scene : mia(scene, lunga);
  const nome = (g: Girabile) => (eps.length > 1 ? `${g.ep} ${g.s.id}` : g.s.id);
  for (const { ep, scene } of montare ? film : [])
    scene.forEach(({ s }, i) => {
      const prima = scene[i - 1]?.s;
      if (prima && prima.primo + prima.fotogrammi !== s.primo) throw new Error(`${ep}: tra ${prima.id} e ${s.id} mancano delle scene: si montano solo scene di fila`);
    });

  // da guardare con le voci: la scena senza la coda, col suo pezzo di audio
  const daGuardare = !montare && !parte && !DEPOSITO;
  const rotte = await giraTutte(
    daGirare.map((g) =>
      lavoroDi(g, nome(g), daGuardare ? async () => unisci(join(FUORI, g.file), await audio(g.ep), g.s.primo / FPS, g.s.fotogrammi / FPS, join(FUORI, g.ep, "assaggi", `${g.s.id}.mp4`)) : undefined),
    ),
    LARGA,
    LAVORATORI,
  );
  for (const { ep, intero, tagliata, scene } of montare ? film : []) {
    const guaste = scene.filter((g) => rotte.has(nome(g)));
    if (guaste.length) {
      console.log(`${ep}: non montato, mancano ${guaste.map((g) => g.s.id).join(", ")}`);
      continue;
    }
    const pronte = scene.map((g) => ({ scena: g.s, file: join(FUORI, g.file) }));
    const base = intero ? ep : `${ep}_${pronte[0].scena.id}-${pronte[pronte.length - 1].scena.id}`;
    const file = `${base}${VERSIONE === "film" ? "_film" : ""}${AGGIUNTE}${LARGA === 1920 ? "" : `_${LARGA}`}.mp4`;
    await monta(await audio(ep), pronte, intero, intero && tagliata, join(FUORI, ep, file));
    if (DEPOSITO) {
      // dove lo cerca film/unisci.ts
      const casa = join(DEPOSITO, `${ep}-intero`);
      mkdirSync(casa, { recursive: true });
      copyFileSync(join(FUORI, ep, file), join(casa, file));
      console.log(`${ep} → ${join(casa, file)}`);
    }
  }
  if (rotte.size) throw new Error(`non girate:\n${[...rotte].map(([n, e]) => `  ${n}: ${e instanceof Error ? e.message : String(e)}`).join("\n")}`);
}

main()
  .catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => Promise.all(squadra.map((l) => l.chiudi())));
