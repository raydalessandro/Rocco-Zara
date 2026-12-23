// Quello che le scene di ep03 hanno in comune: come stanno Zara, Cervara e Rocco quando ascoltano, come si va di
// sasso in sasso, come si cammina da fermi a fermi, le luci dell'episodio.
//
// I gesti si agganciano alle battute (`quando`), come in ep01. Di fissi ci sono solo gli stacchi (`tagli`).

import type { PosaLince } from "../../../cel/cast/lince/posa";
import { fermo, ombraSotto } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import { type PosaZara, passoZara } from "../../../cel/cast/zara/posa";
import type { Attore, Istante, Luce, OmbraATerra } from "../../../cel/motore/contratti";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { TAU, clamp, lerp, liscio, ondeggia } from "../../../cel/motore/numeri";
import { ciglia, quando } from "../../ep01/cel/incontro";

export { quando };

// ------------------------------------------------------------------- luci --
/** Il mattino a Rivalba: chiaro, ancora fresco. */
export const MATTINO: Luce = mescolaLuce(LUCI.albaLavata, LUCI.giorno, 0.5);
/** Il pomeriggio sui Massi. */
export const POMERIGGIO: Luce = mescolaLuce(LUCI.giorno, LUCI.tardoPomeriggio, 0.7);

// --------------------------------------------------------------- chi c'è --
/** Le ciglia da sole: una ogni tre o quattro secondi, ognuno coi suoi momenti (mai quando attacca a parlare). */
const battiti = (seme: number) => Array.from({ length: 12 }, (_, k) => 1.1 + ((seme * 1.37) % 2.4) + k * 3.6 + ((k * seme) % 3) * 0.35);
const viva = (i: Istante, chi: string, s: number) => ({
  resp: Math.sin(i.mondo * 2.1 + s),
  testaRoll: ondeggia(i.mondo * 0.6, s) * 0.02,
  orecchie: [ondeggia(i.mondo, s) * 0.07, ondeggia(i.mondo * 1.1, s + 5) * 0.07] as [number, number],
  chiuso: Math.max(0.04, ciglia(i, chi, battiti(s))),
  bocca: i.bocca(chi),
});

export const zara = (i: Istante, x: number, y: number, posa: PosaZara, altro: Partial<Attore> = {}): Attore => ({
  chi: "zara", x, y, posa: { ...viva(i, "zara", 7), yaw: 0.6, testaYaw: 0.55, pup: 0.5, sorriso: 0, ...posa }, ...altro,
});
/** Cervara: dritta, i ciuffi perfetti, il mento un filo alto. */
export const cervara = (i: Istante, x: number, y: number, posa: PosaLince, altro: Partial<Attore> = {}): Attore => ({
  chi: "cervara", x, y, posa: { ...viva(i, "cervara", 3), yaw: -0.6, testaYaw: -0.5, testaPitch: -0.04, pup: 0.48, sorriso: 0.1, ciuffi: [0, 0], ...posa }, ...altro,
});
export const lince = (i: Istante, seme: number, x: number, y: number, posa: PosaLince = {}, altro: Partial<Attore> = {}): Attore => ({
  chi: "lince", x, y, posa: { ...viva(i, `lince${seme}`, seme), seme, yaw: 0.5, testaYaw: 0.5, pup: 0.5, sorriso: 0.2, ...posa }, ...altro,
});
export const rocco = (i: Istante, x: number, y: number, posa: PosaRocco, altro: Partial<Attore> = {}): Attore => ({
  chi: "rocco", x, y, posa: { ...fermo(i.mondo), chiuso: Math.max(0.05, ciglia(i, "rocco", battiti(5))), bocca: i.bocca("rocco"), sorriso: 0.2, pup: 0.52, ...posa }, bordo: 0.95, ...altro,
});

// ------------------------------------------------------------------ ombre --
export const ombra = (x: number, y: number, lunga = 205): OmbraATerra[] => [
  { x, y: y + 8, a: lunga, b: 32, forza: 0.5 },
  { x, y: y + 5, a: lunga * 0.62, b: 18, forza: 0.4 },
];
export const ombraRocco = (x: number, y: number, yaw = -0.85) => ombraSotto(x, y, yaw);
/** L'ombra sotto ognuno dei presenti (chi è per aria l'ha più piccola: la dà la scena). */
export const ombreDi = (chi: readonly Attore[]): OmbraATerra[] => chi.flatMap((a) => (a.chi === "rocco" ? ombraRocco(a.x, a.y, a.posa.yaw) : ombra(a.x, a.y, 205 * (a.scala ?? 1))));

// ------------------------------------------------------------------- moto --
/** Da fermo a fermo: quanta strada ha fatto a t, e quanto è pieno il passo. */
export function va(t: number, da: number, durata: number, strada: number): { d: number; vivo: number } {
  const r = Math.min(0.6, durata / 3);
  const v = clamp(t - da, 0, durata);
  const a = Math.min(v, r);
  const f = Math.max(0, v - (durata - r));
  const s = (a * a) / (2 * r) + Math.max(0, Math.min(v, durata - r) - r) + (f - (f * f) / (2 * r));
  return { d: (s / (durata - r)) * strada, vivo: liscio(clamp(Math.min(t - da, da + durata - t) / r)) };
}
/** La posa di un gatto che cammina (Zara, Cervara, le linci). `yaw` positivo va a destra. */
export const alPasso = (m: { d: number; vivo: number }, yaw: number, leggero = 0) => ({
  inPiedi: 1, yaw, testaYaw: yaw * 0.9, passo: passoZara(m.d / Math.abs(Math.sin(yaw)), 0, leggero) + 0.001, ampiezza: m.vivo,
});

export interface Salto {
  x: number;
  y: number;
  /** 0 a terra … 1 nel punto più alto */
  su: number;
  /** quale balzo (da 0) e a che punto è, 0…1 */
  k: number;
  u: number;
  fermo: boolean;
}
/** Di sasso in sasso: `aria` secondi di volo, `sosta` a terra. Prima e dopo sta fermo. */
export function diSasso(t: number, punti: readonly { x: number; y: number }[], da: number, aria: number, sosta: number, alto: number): Salto {
  const n = punti.length - 1;
  const g = (t - da) / (aria + sosta);
  if (g <= 0) return { ...punti[0], x: punti[0].x, y: punti[0].y, su: 0, k: 0, u: 0, fermo: true };
  if (g >= n) return { x: punti[n].x, y: punti[n].y, su: 0, k: n, u: 0, fermo: true };
  const k = Math.floor(g);
  const u = clamp(((g - k) * (aria + sosta)) / aria);
  const [a, b] = [punti[k], punti[k + 1]];
  const su = 4 * u * (1 - u);
  const v = lerp(u, liscio(u), 0.45);
  return { x: lerp(a.x, b.x, v), y: lerp(a.y, b.y, v) - alto * su, su, k, u, fermo: false };
}
/** La posa del balzo: un ciclo di corsa per ogni sasso. */
export const inBalzo = (s: Salto, yaw: number, corsa: number) => ({
  inPiedi: 1, corsa, yaw, testaYaw: yaw * 0.85, passo: s.fermo ? 0.001 : (s.k + s.u) * TAU + 0.001, ampiezza: s.fermo ? 0 : 1,
});
