// cartoni/render/storia.ts — dove sta la storia che si gira. Tutti gli attrezzi lo chiedono qui.
//
// Una storia è una cartella fatta così; se non si dice niente è cartoni/. Con --storia <cartella> gli stessi motori ne girano un'altra
// (test/film_finto è la più piccola che c'è).
//
//   film/film.ts                          che film è: titolo, episodi, passaggi (motore/film.ts)
//   cel/cast/<id>/  cel/luoghi/<id>/  cel/inserti/    i disegni
//   episodi/<id>/                         copione.ts, partitura.ts, cel/<scena>.ts, volume/<scena>.ts, voce/
//   cast/voci.ts  voce/voce.json  brani/  le voci e i brani, se ci sono

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Brani } from "../audio/brani";
import { type Film, difettiFilm, titoloDallaProsa } from "../motore/film";
import type { ProfiloVoce } from "../motore/voce";

export const RADICE = resolve(__dirname, "../..");
const QUESTA = join(RADICE, "cartoni");
const i = process.argv.indexOf("--storia");
export const STORIA = i >= 0 ? resolve(process.argv[i + 1] ?? "") : QUESTA;
/** Quello che si passa a un altro attrezzo perché lavori sulla stessa storia. */
export const CON_STORIA = STORIA === QUESTA ? [] : ["--storia", STORIA];
/** Dove finisce quello che si gira (fuori da git). */
export const USCITA = join(STORIA, "out");

/** Un modulo della storia, dal suo posto nella cartella. */
export const carica = async <M>(p: string): Promise<M> => (await import(pathToFileURL(join(STORIA, p)).href)) as M;

export async function ilFilm(): Promise<Film> {
  if (!existsSync(join(STORIA, "film/film.ts"))) throw new Error(`${STORIA}: manca film/film.ts, che dice che film è`);
  const { film } = await carica<{ film: Film }>("film/film.ts");
  const guai = difettiFilm(film);
  if (guai.length) throw new Error(`film/film.ts non torna:\n  ${guai.join("\n  ")}`);
  return film;
}
/** Gli episodi del film numero n (uno solo, se la storia non ne fa di più). */
export function parte(film: Film, n = 1): readonly string[] {
  const e = film.episodi[n - 1];
  if (!e) throw new Error(`${film.titolo}: il film ${n} non c'è, ce ne sono ${film.episodi.length}`);
  return e;
}
export const titoloDi = (film: Film, id: string): string => {
  const f = join(RADICE, film.prosa, `${id}.md`);
  return (existsSync(f) && titoloDallaProsa(readFileSync(f, "utf8"))) || id;
};
/** I brani registrati della storia: se il registro non c'è, nessuno. */
export const iBrani = (): Brani => (existsSync(join(STORIA, "brani/brani.json")) ? (JSON.parse(readFileSync(join(STORIA, "brani/brani.json"), "utf8")) as Brani) : {});
/** Le voci di chi parla: chi non c'è non si sente. */
export const leVoci = async (): Promise<Record<string, ProfiloVoce>> => (existsSync(join(STORIA, "cast/voci.ts")) ? (await carica<{ VOCI: Record<string, ProfiloVoce> }>("cast/voci.ts")).VOCI : {});
