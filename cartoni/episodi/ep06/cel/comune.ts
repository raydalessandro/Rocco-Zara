// Quello che le scene di ep06 hanno in comune: chi c'è, come sta e come si muove è in ep05/cel/comune.ts (è la stessa gente);
// qui ci sono le sacche, la gente del mercato e la luce della mappa del film.
import { FALCATA_GIURATO } from "../../../cel/cast/giurato";
import type { DatiSacco } from "../../../cel/inserti/sacco";
import type { Attore, Cosa, Istante, Luce } from "../../../cel/motore/contratti";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { type Scelte, muto, riccio } from "../../ep05/cel/comune";

export * from "../../ep05/cel/comune";
export type { Scelte };

/** Il fondale e la luce di una scena, dalla mappa del film. */
export const luceDi = (scena: string) => ({ fondale: fondaleFilm("ep06", scena), luce: (i: Istante): Luce => luceFilm("ep06", scena, i.t / i.durata) });
/** Una sacca. Le tre sono uguali: è tutto lì. */
export const sacco = (x: number, y: number, dati: Partial<DatiSacco> = {}, piano: Cosa["piano"] = "davanti"): Cosa => ({ tipo: "sacco", piano, dati: { x, y, scala: 0.62, ...dati } satisfies DatiSacco });

/** Uno del mercato che passa: da `x0`, a `v` pixel al secondo (negativo: verso sinistra). */
export const passa = (i: Istante, x0: number, y: number, v: number, seme: number): Attore => {
  const verso = v < 0 ? -1 : 1;
  const strada = Math.abs(v) * i.t;
  return muto(i, x0 + v * i.t, y, { seme, yaw: 1.25 * verso, testaYaw: 1.15 * verso, passo: (strada / Math.sin(1.25) / FALCATA_GIURATO) * Math.PI * 2 + 0.001, ampiezza: 1 });
};
/** La gente ferma ai banchi, dietro a tutto: [x, verso, seme, che cosa è]. */
export const gente = (i: Istante, chi: readonly (readonly [number, number, number, ("capriolo" | "riccio")?])[], y = 1262): Attore[] =>
  chi.map(([x, verso, seme, che]) => (che === "riccio" ? riccio(i, x, y + 24, { seme, yaw: 0.8 * verso, testaYaw: 0.85 * verso }) : muto(i, x, y + (seme % 3) * 6, { seme, polsi: 0, yaw: 0.85 * verso, testaYaw: 0.9 * verso })));

/** Un lancio: dov'è a `t` secondi dallo stacco, e quanto ha girato. */
export function lancio(t: number, { x, y, vx, vy, terra, gira = 0 }: { x: number; y: number; vx: number; vy: number; terra: number; gira?: number }): { x: number; y: number; gira: number; vola: boolean } {
  const G = 1700;
  if (t <= 0) return { x, y, gira: 0, vola: false };
  const cade = (vy + Math.sqrt(vy * vy + 2 * G * (terra - y))) / G;
  if (t < cade) return { x: x + vx * t, y: y - vy * t + (G / 2) * t * t, gira: gira * t, vola: true };
  // rotola ancora un poco e si ferma dritta
  const giri = Math.round((gira * cade + Math.sign(gira) * 0.6) / (Math.PI * 2)) * Math.PI * 2;
  const u = Math.min(1, (t - cade) / 0.7);
  const f = 1 - (1 - u) ** 2;
  return { x: x + vx * cade + vx * 0.24 * f, y: terra - 34 * Math.abs(Math.sin(u * Math.PI * 1.5)) * (1 - u), gira: gira * cade + (giri - gira * cade) * f, vola: false };
}
