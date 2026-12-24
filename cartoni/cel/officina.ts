// cartoni/cel/officina.ts — chi dipinge le scene, e in che ordine: i lavoratori di gira.ts.
//
// Il disegno occupa un processore per volta: a rendere sono tante scene insieme, non tanti lavoratori sulla stessa.
// Ogni lavoratore (un Chromium) si prende una scena e la porta in fondo, così i fondali si dipingono una volta sola;
// quando le scene da cominciare sono finite aiuta chi ne ha ancora tanta. Cambiando scena il Chromium si chiude, e la
// memoria torna libera. Una scena si gira a pezzi di quattro secondi, tenuti da parte finché non è intera: se tutto si
// ferma, si riparte dal pezzo dopo. Se è Chromium a cadere, il pezzo si rifà con uno nuovo.
//
// Fuori di qui (gira.ts) si decide che cosa girare; qui non si sa niente di regia né di episodi.

import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { availableParallelism, totalmem } from "node:os";
import { basename, dirname, join } from "node:path";
import { apriChromium } from "../render/gira.mjs";
import type { Fotogramma } from "./motore/contratti";
import { FPS } from "./motore/ripresa";

/** Quanti fotogrammi in un pezzo: quello che si perde, al massimo, se si ferma tutto. */
export const PEZZO = 96;
/** Memoria che un lavoratore può arrivare a tenere, coi fondali più grandi. */
const MEMORIA = 2.5 * 2 ** 30;
/** Uno per processore, se la memoria basta. */
export const quantiLavoratori = (processori = availableParallelism(), memoria = totalmem()): number => Math.max(1, Math.min(processori, Math.floor(memoria / MEMORIA)));

// ---------------------------------------------------------------- i conti --
/** Una scena tagliata a pezzi contigui: [da, a). */
export const pezzi = (n: number, lungo = PEZZO): [number, number][] => {
  const quanti = Math.max(1, Math.round(n / lungo));
  return Array.from({ length: quanti }, (_, i) => [Math.floor((n * i) / quanti), Math.floor((n * (i + 1)) / quanti)]);
};

/** Divide dei lavori tra più macchine, pari di peso: gli indici che toccano alla macchina `parte` (da 1) di `quante`. */
export function spartisci(pesi: readonly number[], parte: number, quante: number): number[] {
  if (!(Number.isInteger(parte) && Number.isInteger(quante) && parte >= 1 && parte <= quante)) throw new Error(`la parte ${parte}/${quante} non esiste`);
  const carico = new Array<number>(quante).fill(0);
  const mie: number[] = [];
  const ordine = pesi.map((p, i) => [p, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (const [p, i] of ordine) {
    const chi = carico.indexOf(Math.min(...carico));
    carico[chi] += p;
    if (chi === parte - 1) mie.push(i);
  }
  return mie.sort((a, b) => a - b);
}

// ------------------------------------------------------------- i programmi --
/** Lancia un programma e aspetta, senza fermare gli altri lavori. */
export function lancia(programma: string, argomenti: string[], o: { dentro?: Buffer; raccogli?: boolean; cwd?: string } = {}): Promise<Buffer> {
  return new Promise((ok, ko) => {
    const p = spawn(programma, argomenti, { cwd: o.cwd, stdio: [o.dentro ? "pipe" : "ignore", o.raccogli ? "pipe" : "inherit", "inherit"] });
    const esce: Buffer[] = [];
    p.stdout?.on("data", (b: Buffer) => esce.push(b));
    p.on("error", ko);
    p.on("close", (c) => (c ? ko(new Error(`${programma} ${c}`)) : ok(Buffer.concat(esce))));
    p.stdin?.on("error", () => {});
    p.stdin?.end(o.dentro);
  });
}
export const ffmpeg = (...a: string[]): Promise<Buffer> => lancia("ffmpeg", ["-y", "-v", "error", ...a]);

/** Fa i lavori, al massimo `insieme` per volta; i risultati nell'ordine dei lavori. */
export async function inFila<A, B>(lavori: readonly A[], insieme: number, fai: (a: A, i: number) => Promise<B>): Promise<B[]> {
  const out = new Array<B>(lavori.length);
  let n = 0;
  await Promise.all(
    Array.from({ length: Math.min(insieme, lavori.length) }, async () => {
      for (let i = n++; i < lavori.length; i = n++) out[i] = await fai(lavori[i], i);
    }),
  );
  return out;
}

/** Unisce dei video fatti allo stesso modo, senza ricodificarli. */
export async function accosta(file: readonly string[], uscita: string, ...altro: string[]): Promise<void> {
  const lista = `${uscita}.lista.txt`;
  writeFileSync(lista, file.map((p) => `file '${p}'`).join("\n"));
  await ffmpeg("-f", "concat", "-safe", "0", "-i", lista, ...altro, "-c", "copy", uscita);
  rmSync(lista);
}

// -------------------------------------------------------------- le pagine --
interface Pagina {
  goto(url: string): Promise<unknown>;
  addScriptTag(o: { content: string }): Promise<unknown>;
  evaluate<A, R>(f: (a: A) => R, a: A): Promise<R>;
}
interface Browser {
  newPage(): Promise<Pagina>;
  close(): Promise<void>;
}
/** Quanto si aspetta un fotogramma prima di dare Chromium per perso (il primo dipinge anche i fondali). */
const ATTESA = 180_000;
class Caduto extends Error {}

/** Un Chromium: resta aperto finché i disegni sono gli stessi (i fondali si dipingono una volta). */
export class Lavoratore {
  private browser?: Browser;
  private pagina?: Pagina;
  private js = "";
  async immagine(js: string, f: Fotogramma, larga: number, etichetta?: string): Promise<Buffer> {
    if (!this.pagina || this.js !== js) {
      // chiudere solo la pagina non basta: dopo una dozzina di scene la memoria finisce
      await this.chiudi();
      this.browser = (await apriChromium()) as Browser;
      const p = await this.browser.newPage();
      await p.goto("about:blank");
      await p.addScriptTag({ content: js });
      await p.evaluate(() => (globalThis as unknown as { CEL: { pronto: Promise<void> } }).CEL.pronto, null);
      this.pagina = p;
      this.js = js;
    }
    let sveglia: NodeJS.Timeout | undefined;
    try {
      const url = await Promise.race([
        this.pagina.evaluate(
          ([f, l, e]) => (globalThis as unknown as { CEL: { immagine(f: unknown, l: number, e?: string): string } }).CEL.immagine(f, l, e ?? undefined),
          [f, larga, etichetta ?? null] as const,
        ),
        new Promise<never>((_, ko) => (sveglia = setTimeout(() => ko(new Caduto("Chromium non risponde")), ATTESA))),
      ]);
      return Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
    } catch (e) {
      throw /crashed|closed|disconnected/i.test(String(e)) ? new Caduto(String(e)) : e;
    } finally {
      clearTimeout(sveglia);
    }
  }
  async chiudi(): Promise<void> {
    const b = this.browser;
    this.browser = this.pagina = undefined;
    await b?.close().catch(() => {});
  }
}

/** Un pezzo di scena, muto. Finché non è intero ha un altro nome: un pezzo a metà non si scambia per buono. */
async function giraPezzo(l: Lavoratore, js: string, ff: readonly Fotogramma[], larga: number, file: string): Promise<void> {
  const p = spawn(
    "ffmpeg",
    ["-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", `${FPS}`, "-i", "-", "-c:v", "libx264", "-crf", "15", "-preset", "veryfast", "-threads", "2", "-pix_fmt", "yuv420p", `${file}.mp4`],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  let caduto = false;
  p.stdin.on("error", () => (caduto = true));
  const fine = new Promise<void>((ok, ko) => {
    p.on("error", ko);
    p.on("close", (c) => {
      caduto = true;
      p.stdin.emit("drain");
      if (c) ko(new Error(`ffmpeg ${c}`));
      else ok();
    });
  });
  fine.catch(() => {});
  try {
    for (const f of ff) {
      if (!p.stdin.write(await l.immagine(js, f, larga)) && !caduto) await new Promise((r) => p.stdin.once("drain", r));
      if (caduto) break;
    }
  } catch (e) {
    // se un disegno si rompe, ffmpeg resterebbe ad aspettare e il comando non finirebbe mai
    p.kill("SIGKILL");
    throw e;
  }
  p.stdin.end();
  await fine;
  renameSync(`${file}.mp4`, file);
}

// ----------------------------------------------------------------- la coda --
/** Una scena da girare: i suoi fotogrammi, i disegni che usa e il video che ne esce. */
export interface Ripresa {
  js: string;
  ff: Fotogramma[];
  /** cambia se cambiano i fotogrammi o i disegni */
  chiave: string;
  uscita: string;
}
export interface Lavoro {
  nome: string;
  /** quanti fotogrammi, per sapere a che punto siamo prima di averla preparata */
  peso: number;
  /** si chiama quando tocca a lei: tutte le scene del film insieme non ci starebbero in memoria. `null`: è già a posto */
  prepara(l: Lavoratore): Promise<Ripresa | null>;
  /** il video è pronto (o lo era già) */
  fatta?(r: Ripresa | null): Promise<void>;
}
interface Aperta {
  lavoro: Lavoro;
  r: Ripresa;
  cartella: string;
  daFare: [number, number, string][];
  mancano: number;
  tutti: string[];
  rotta?: unknown;
}

/** Gira tutte le scene. Se una si rompe le altre vanno avanti; torna gli errori, per nome. */
export async function giraTutte(lavori: readonly Lavoro[], larga: number, quanti: number, dillo: (riga: string) => void = console.log): Promise<Map<string, unknown>> {
  const rotte = new Map<string, unknown>();
  const coda = [...lavori];
  const aperte: Aperta[] = [];
  const attese = new Set<Promise<unknown>>();
  const inizio = process.uptime();
  let [scene, girati, restano] = [0, 0, lavori.reduce((s, x) => s + x.peso, 0)];
  const aspetta = async <T>(p: Promise<T>): Promise<T> => {
    const q = p.catch(() => {});
    attese.add(q);
    try {
      return await p;
    } finally {
      attese.delete(q);
    }
  };
  const chiudi = async (x: Lavoro, r: Ripresa | null, e?: unknown) => {
    restano -= x.peso;
    scene++;
    try {
      if (e) throw e;
      await x.fatta?.(r);
      const min = (process.uptime() - inizio) / 60;
      const quando = girati && scene < lavori.length ? `, mancano circa ${Math.max(1, Math.round((min / girati) * restano))}′` : "";
      dillo(`${x.nome}: ${r ? `${r.ff.length} fotogrammi` : "già girata, uguale"} · ${scene}/${lavori.length}${quando}`);
    } catch (e) {
      rotte.set(x.nome, e);
      dillo(`${x.nome}: NON GIRATA · ${e instanceof Error ? e.message : String(e)}`);
    }
  };
  const apri = async (x: Lavoro, l: Lavoratore): Promise<Aperta | null> => {
    let r: Ripresa | null;
    try {
      r = await x.prepara(l);
    } catch (e) {
      await chiudi(x, null, e);
      return null;
    }
    if (!r) {
      await chiudi(x, null);
      return null;
    }
    // i pezzi di un'altra versione della scena non servono più
    const casa = dirname(r.uscita);
    const nome = `.pezzi-${basename(r.uscita, ".mp4")}-`;
    const cartella = join(casa, `${nome}${r.chiave}`);
    mkdirSync(cartella, { recursive: true });
    for (const n of readdirSync(casa)) if (n.startsWith(nome) && n !== basename(cartella)) rmSync(join(casa, n), { recursive: true, force: true });
    const tutti = pezzi(r.ff.length).map(([da, a], i) => [da, a, join(cartella, `${String(i).padStart(3, "0")}.pezzo`)] as [number, number, string]);
    const daFare = tutti.filter(([, , f]) => !existsSync(f));
    const s: Aperta = { lavoro: x, r, cartella, daFare, mancano: daFare.length, tutti: tutti.map((p) => p[2]) };
    if (!daFare.length) await finisci(s);
    else aperte.push(s);
    return s;
  };
  const finisci = async (s: Aperta) => {
    if (aperte.includes(s)) aperte.splice(aperte.indexOf(s), 1);
    try {
      if (s.rotta) throw s.rotta;
      const tmp = join(s.cartella, "tutto.mp4");
      await accosta(s.tutti, tmp);
      renameSync(tmp, s.r.uscita);
      rmSync(s.cartella, { recursive: true, force: true });
      await chiudi(s.lavoro, s.r);
    } catch (e) {
      await chiudi(s.lavoro, null, e);
    }
  };
  const lavora = async (l: Lavoratore) => {
    let mia: Aperta | null = null;
    for (;;) {
      if (!mia?.daFare.length) {
        const nuova = coda.shift();
        if (nuova) {
          mia = await aspetta(apri(nuova, l));
          continue;
        }
        // niente di nuovo: si aiuta la scena che ne ha di più
        mia = aperte.filter((s) => s.daFare.length).sort((a, b) => b.daFare.length - a.daFare.length)[0] ?? null;
        if (!mia) {
          if (!attese.size) return;
          await Promise.race(attese);
          continue;
        }
      }
      const s: Aperta = mia;
      const [da, a, file] = s.daFare.shift()!;
      for (let prova = 1; ; prova++) {
        try {
          await giraPezzo(l, s.r.js, s.r.ff.slice(da, a), larga, file);
          girati += a - da;
          break;
        } catch (e) {
          await l.chiudi();
          if (e instanceof Caduto && prova < 3) {
            dillo(`${s.lavoro.nome}: Chromium è caduto, rifaccio il pezzo ${da}-${a}`);
            continue;
          }
          s.rotta ??= e;
          s.mancano -= s.daFare.length;
          s.daFare = [];
          break;
        }
      }
      if (--s.mancano === 0) await finisci(s);
    }
  };
  const squadra = Array.from({ length: Math.max(1, quanti) }, () => new Lavoratore());
  try {
    await Promise.all(squadra.map(lavora));
  } finally {
    await Promise.all(squadra.map((l) => l.chiudi()));
  }
  return rotte;
}

// -------------------------------------------------------------- le impronte --
/** Accanto a ogni video: la sua chiave, quella dei soli dati, e quanto pesa (una copia a metà non si scambia per buona). */
export interface Impronta {
  chiave: string;
  dati?: string;
  peso?: number;
}
export function leggiImpronta(video: string): Impronta | null {
  if (!existsSync(video) || !existsSync(`${video}.chiave`)) return null;
  const [chiave, dati, peso] = readFileSync(`${video}.chiave`, "utf8").split("\n");
  // una cartella condivisa può aggiungere qualcosa in coda ai video: conta solo che non ne manchi un pezzo
  if (peso && statSync(video).size < Number(peso)) return null;
  return { chiave, dati: dati || undefined, peso: peso ? Number(peso) : undefined };
}
export const scriviImpronta = (video: string, chiave: string, dati = ""): void => writeFileSync(`${video}.chiave`, [chiave, dati, statSync(video).size].join("\n"));

/** Copia un video con la sua impronta, l'impronta per ultima: chi la trova trova anche il video. */
export function copia(da: string, a: string): void {
  mkdirSync(dirname(a), { recursive: true });
  rmSync(`${a}.chiave`, { force: true });
  copyFileSync(da, `${a}.tmp`);
  renameSync(`${a}.tmp`, a);
  copyFileSync(`${da}.chiave`, `${a}.chiave`);
}

/** Ogni quanti fotogrammi si confronta una scena già girata. */
export const CONFRONTO = 12;
/** Quanti pixel fa il lato di un quadretto, nel confronto. */
const QUADRETTO = 8;
/** Di quanto può differire un quadretto (0…255): la compressione del video arriva a 9, un disegno cambiato va oltre. */
const TOLLERA = 14;
/** Vero se la scena già girata è uguale a come verrebbe adesso, guardando due fotogrammi al secondo. */
export async function uguale(l: Lavoratore, video: string, r: Pick<Ripresa, "js" | "ff">, larga: number): Promise<boolean> {
  const [w, h] = [Math.round(larga / QUADRETTO), Math.round((larga * 9) / 16 / QUADRETTO)];
  const piccoli = ["-vf", `scale=${w}:${h}:flags=area,format=rgb24`, "-f", "rawvideo", "-"];
  const scelti = r.ff.filter((_, i) => i % CONFRONTO === 0);
  const vecchi = await lancia("ffmpeg", ["-v", "error", "-i", video, "-fps_mode", "passthrough", ...piccoli.map((x) => x.replace("scale=", `select='not(mod(n,${CONFRONTO}))',scale=`))], { raccogli: true });
  const quadro = w * h * 3;
  if (vecchi.length !== quadro * scelti.length) return false;
  for (const [i, f] of scelti.entries()) {
    const nuovo = await lancia("ffmpeg", ["-v", "error", "-f", "mjpeg", "-i", "-", ...piccoli], { raccogli: true, dentro: await l.immagine(r.js, f, larga) });
    for (let k = 0; k < quadro; k++) if (Math.abs(nuovo[k] - vecchi[i * quadro + k]) > TOLLERA) return false;
  }
  return true;
}
