// Quello che le scene di Anguicorte (ep11) e del valico (ep12) hanno in comune: chi c'è e come sta quando aspetta,
// come cammina ognuno, le luci. Gli stacchi li danno le parole (tempi.ts).

import { FALCATA_BUE } from "../../../cel/cast/bue";
import { FALCATA_BUFALO } from "../../../cel/cast/bufalo";
import { FALCATA_MASTINO, type PosaMastino } from "../../../cel/cast/mastino";
import { FALCATA_MERCANTE, type PosaMercante } from "../../../cel/cast/mercante";
import { type PosaZoccoli, passoDi } from "../../../cel/cast/montanaro/posa";
import { FALCATA_MULO, type PosaMulo } from "../../../cel/cast/mulo";
import type { PosaArtiglio } from "../../../cel/cast/artiglio";
import type { PosaBiscia } from "../../../cel/cast/biscia";
import type { PosaSerpe } from "../../../cel/cast/biscia/corpo";
import { LUCE_GELO } from "../../../cel/luoghi/forterocca/comune/fuochi";
import type { Attore, Cosa, Istante, Luce } from "../../../cel/motore/contratti";
import { luceFilm } from "../../../film/colori";
import { batti, clamp, ondeggia, rampa, TAU } from "../../../cel/motore/numeri";
import { va } from "../../ep03/cel/comune";

export { alPasso, rocco, va, zara } from "../../ep03/cel/comune";
export { LUCE_GELO };

// ------------------------------------------------------------------- luci --

/** Il limone della corte (docs/COLORI_FILM.md), a due terzi: di più, Rocco diventa verde. */
export const limone = (scena: string, u: number): Luce => {
  const L = luceFilm("ep11", scena, u);
  return { ...L, tinta: { ...L.tinta, forza: L.tinta.forza * 0.68 } };
};

// --------------------------------------------------------------- chi c'è --
/** Ognuno respira e sbatte gli occhi a tempo suo, mai mentre parla. */
const viva = (i: Istante, chi: string, seme: number) => ({
  resp: Math.sin(i.mondo * 1.8 + seme * 1.7),
  testaRoll: ondeggia(i.mondo * 0.4, seme) * 0.015,
  chiuso: i.battute.some((b) => b.chi === chi && i.t > b.da - 0.3 && i.t < b.a) ? 0 : batti(i.mondo % 9, [0.9 + ((seme * 0.7) % 1.6), 4.3 + ((seme * 1.1) % 2.3)]),
  bocca: i.bocca(chi),
});
type Altro = Partial<Attore>;
const chiunque = <P extends object>(chi: string, base: P) => (i: Istante, x: number, y: number, posa: P = {} as P, altro: Altro = {}): Attore => {
  const seme = (posa as { seme?: number }).seme ?? 0;
  return { chi, x, y, posa: { ...viva(i, chi, seme + chi.length), ...base, ...posa } as Attore["posa"], ...altro };
};
/** Il mulo grigio: dritto, gli occhi bassi sul registro. */
export const mulo = chiunque<PosaMulo>("mulo", { basto: 1, yaw: 1.1, testaYaw: 1, pup: 0.46, sorriso: 0 });
export const mercante = chiunque<PosaMercante>("mercante", { yaw: -1, testaYaw: -0.9, sorriso: 0.15, pup: 0.46 });
export const bufalo = chiunque<PosaZoccoli>("bufalo", { seme: 1, yaw: 1.1, pup: 0.44, sorriso: 0 });
export const bue = chiunque<PosaZoccoli>("bue", { seme: 1, yaw: 1.1, pup: 0.44, sorriso: 0 });
/** Seme 0 è il Mastino; da 1 in su le guardie. */
export const mastino = chiunque<PosaMastino>("mastino", { seme: 1, yaw: 0.6, pup: 0.42, sorriso: -0.1 });
export const artiglio = chiunque<PosaArtiglio>("artiglio", { yaw: -0.5, testaYaw: -0.5, ali: 0.3, pup: 0.4 });
export const bissa = chiunque<PosaSerpe>("bissa", { yaw: 0.8, testaYaw: 0.8, pup: 0.4 });
export const aspide = chiunque<PosaSerpe>("aspide", { yaw: 0.4, testaYaw: 0.4, pup: 0.36, coda: 0 });
export const biscia = chiunque<PosaBiscia>("biscia", { corte: 1, yaw: 0.3, testaYaw: 0.3, chiuso: 0.55, sorriso: 0.1 });
/** La corte al sole: ferme come cose preziose. `x` è la prima. */
export const corte = (i: Istante, y: number, xx: readonly number[], posa: PosaBiscia = {}): Attore[] => xx.map((x, n) => biscia(i, x, y, { corte: (n % 4) + 1, yaw: n % 2 ? -0.4 : 0.4, testaYaw: n % 2 ? -0.3 : 0.4, ...posa }));

// ------------------------------------------------------------------- moto --
export const FALCATE = { bue: FALCATA_BUE, bufalo: FALCATA_BUFALO, mastino: FALCATA_MASTINO, mercante: FALCATA_MERCANTE, mulo: FALCATA_MULO, guardia: FALCATA_MASTINO * 0.72 } as const;
/** Chi va su zoccoli o a passo di guardia: da fermo a fermo, le zampe non slittano. Ritorna quanto si è spostato e la posa. */
export function cammino(chi: keyof typeof FALCATE, t: number, da: number, durata: number, strada: number): { dx: number; posa: { passo: number; ampiezza: number } } {
  const m = va(t, da, durata, strada);
  return { dx: m.d, posa: { passo: passoDi(Math.abs(m.d), FALCATE[chi]), ampiezza: m.vivo } };
}
/** La fila che avanza a scatti: `n` passi, ognuno di `lungo` px, uno ogni `ogni` secondi. */
export function scatti(chi: keyof typeof FALCATE, t: number, da: number, ogni: number, lungo: number): { dx: number; posa: { passo: number; ampiezza: number } } {
  const k = Math.max(0, Math.floor((t - da) / ogni));
  const m = va(t - da - k * ogni, 0, ogni * 0.55, lungo);
  const d = t < da ? 0 : k * lungo + m.d;
  return { dx: d, posa: { passo: passoDi(Math.abs(d), FALCATE[chi]), ampiezza: t < da ? 0 : m.vivo } };
}
/**
 * Chi si volta da fermo lo fa a passetti: le zampe si staccano invece di scivolare in tondo. Da `a` a `b`; se intanto
 * comincia a camminare, vince la camminata (`cammina`). `quanti` sono i giri di passo.
 */
export function gira(t: number, a: number, b: number, cammina: { passo: number; ampiezza: number }, quanti = 2): { passo: number; ampiezza: number } {
  const forza = 0.45 * vaETorna(t, a, a + 0.2, b - 0.2, b);
  return cammina.ampiezza > 0.02 || forza === 0 ? cammina : { passo: quanti * TAU * clamp((t - a) / (b - a)), ampiezza: forza };
}
/** Sale fra a e b, resta, scende fra c e d. */
export const vaETorna = (t: number, a: number, b: number, c: number, d: number): number => rampa(t, a, b) * (1 - rampa(t, c, d));

/** Un inserto davanti a tutti. */
export const davanti = (tipo: string, dati: object): Cosa => ({ tipo, piano: "davanti", dati });
