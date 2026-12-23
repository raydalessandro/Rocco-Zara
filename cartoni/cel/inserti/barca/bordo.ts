// cartoni/cel/inserti/barca/bordo.ts — salire a bordo: i numeri della barca, senza disegni.
//
// La regia fa `const b = barca({ x, y: ACQUA, t })` e ha tutto quello che serve:
//   cose:   [b.dietro, b.davanti]                 (la prima dietro alla gente, la seconda davanti)
//   attori: { chi: "brenta", ...b.poppa, posa: { yaw: b.yaw, ...b.voga(fase) } }
//           { chi: "rocco", ...b.posto(40), posa: … }
// Chi è a bordo sale e scende con lei. Puro: stessi numeri, stessa barca.

import type { Cosa } from "../../motore/contratti";
import { type P, TAU, clamp, lerp, liscio } from "../../motore/numeri";
import { RIPOSO, traMani } from "../../cast/lontra/gesti";
import type { PosaLontra, Punto } from "../../cast/lontra/posa";
import { vista } from "../../cast/zara/pelle";

/** Mezza lunghezza, e dove sta chi voga: spazio della barca (x di lato, y in giù dal pelo dell'acqua, z verso prua). */
export const MEZZA = 760;
const POPPA: P = [0, -58, -520];
const BRENTA = 1.45;
/** gli scalmi: [distanza dal mezzo, y, z] */
const SCALMO: P = [146, -168, -440];
const LUNGO = 470;

export interface Dove {
  /** il centro della barca, nel mondo */
  x: number;
  /** il pelo dell'acqua */
  y: number;
  t: number;
  /** come i personaggi: positivo va verso destra. Il profilo pieno è ±π/2 */
  yaw?: number;
  /** quanto pesca in più, 0…1: con Rocco a bordo è 1 */
  carico?: number;
  /** quanto si muove l'acqua, 0…1 e oltre */
  onda?: number;
  /** la fase della vogata (giri), e 1 = remi tirati in barca */
  fase?: number;
  fermo?: number;
  /** il carico sotto il telo di canne, a prua (ep03, ep04): 1 c'è; il telo respira appena. `muove` 0…1: qualcosa si muove sotto */
  telo?: number;
  /** il telo scostato (ep04 p.17): scivolato verso prua, floscio, che sotto non c'è più niente. 0…1 */
  scostato?: number;
  muove?: number;
  /** la barca intera, più piccola o più grande attorno a (x, y): da lontano è 0.12. `poppa` e `posto()` la seguono */
  scala?: number;
}
export interface DatiBarca extends Required<Dove> {
  parte: "dietro" | "davanti";
}

/** Quanto sale e quanto beccheggia, adesso. */
export function galleggia({ t, onda, carico, fase, fermo }: DatiBarca): { dy: number; ang: number } {
  const spinta = Math.sin(TAU * fase) * (1 - fermo);
  return {
    dy: (Math.sin(t * 1.9) * 6 + Math.sin(t * 3.1 + 1) * 2.4) * onda + carico * 26,
    ang: (Math.sin(t * 1.9 + 1.2) * 0.011 + Math.sin(t * 2.7) * 0.004) * onda + spinta * 0.004,
  };
}
/** Il profilo dell'orlo: quanto è larga e quanto è alta la barca a z (−1 poppa … 1 prua). */
export const orlo = (u: number): number[] => [
  lerp(118, 158, Math.sqrt(clamp(1 + u))) * (u > 0 ? Math.sqrt(Math.max(0, 1 - Math.pow(u, 2.6))) : 1),
  -128 - 26 * u * u - (u > 0 ? 84 * Math.pow(u, 3) : 22 * u * u),
];

/** Un punto della barca → il mondo a grandezza piena (`scala` la mette chi disegna): [x, y, profondità, scala]. */
export function sullaBarca(d: DatiBarca): (p: P) => number[] {
  const V = vista(0, 0, 1, d.yaw);
  const { dy, ang } = galleggia(d);
  const verso = Math.sin(d.yaw) < 0 ? -1 : 1;
  const [c, s] = [Math.cos(ang * verso), Math.sin(ang * verso)];
  return (p) => {
    const q = V.pro(p);
    return [d.x + q[0] * c - q[1] * s, d.y + dy + q[0] * s + q[1] * c, q[2], q[3]];
  };
}

/** Un remo: il pugno e la pala, nello spazio di chi voga (la lontra), da una parte. */
export function remo(d: -1 | 1, fase: number, fermo: number): { pugno: Punto; scalmo: Punto; pala: Punto } {
  const f = ((fase % 1) + 1) % 1;
  // mezzo giro in acqua: le zampe spingono avanti, la pala va indietro; poi si abbassano e la pala torna
  const acqua = f < 0.55;
  const u = acqua ? f / 0.55 : (f - 0.55) / 0.45;
  const avanti = acqua ? liscio(u) : 1 - liscio(u);
  const giu = acqua ? 0 : Math.sin(Math.PI * u);
  const S = [(d * SCALMO[0]) / BRENTA, (SCALMO[1] - POPPA[1]) / BRENTA, (SCALMO[2] - POPPA[2]) / BRENTA];
  const voga = [d * 24, -138 + giu * 26, lerp(36, 72, avanti)];
  const v = S.map((q, i) => q - voga[i]);
  const l = Math.hypot(...v);
  // in barca: lungo il bordo, verso prua, appena sollevato
  const k = liscio(clamp(fermo));
  const dir = v.map((q, i) => lerp(q / l, [d * 0.1, -0.02 - 0.5 * Math.sin(Math.PI * k), 1][i], k));
  const n = Math.hypot(...dir);
  const lungo = (q: number) => S.map((p, i) => p + (dir[i] / n) * q) as Punto;
  return { pugno: lungo(-lerp(l, 40, k)), scalmo: S as Punto, pala: lungo(LUNGO / BRENTA) };
}

/** Dove poggia chi è a bordo, e la quota sotto cui non si disegna: le zampe non spuntano sotto lo scafo. */
export interface Posto {
  x: number;
  y: number;
  finoA: number;
  scala: number;
}
export interface Barca {
  dietro: Cosa<DatiBarca>;
  davanti: Cosa<DatiBarca>;
  yaw: number;
  /** dove sta chi voga, in piedi a poppa */
  poppa: Posto;
  /** un posto sul fondo: z da −1 (poppa) a 1 (prua), x di lato (+ la sua sinistra), `alto` quanto sta su */
  posto(z: number, x?: number, alto?: number): Posto;
  /** le zampe e i remi di chi voga */
  voga(): Pick<PosaLontra, "mani" | "remi" | "china">;
}
export function barca(o: Dove): Barca {
  const d = { yaw: Math.PI / 2 - 0.16, carico: 0, onda: 1, fase: 0, fermo: 0, telo: 0, scostato: 0, muove: 0, scala: 1, ...o };
  const B = sullaBarca({ ...d, parte: "dietro" });
  const qui = (p: P): Posto => {
    const q = B(p);
    return { x: lerp(d.x, q[0], d.scala), y: lerp(d.y, q[1], d.scala), finoA: d.y, scala: d.scala };
  };
  return {
    dietro: { tipo: "barca", piano: "dietro", dati: { ...d, parte: "dietro" } },
    davanti: { tipo: "barca", piano: "davanti", dati: { ...d, parte: "davanti" } },
    yaw: d.yaw,
    poppa: qui(POPPA),
    posto: (z, x = 0, alto = 0) => qui([x, -10 - alto, z * MEZZA]),
    voga: () => {
      const [a, b] = [remo(-1, d.fase, d.fermo), remo(1, d.fase, d.fermo)];
      const lascia = clamp(d.fermo * 2 - 1);
      return {
        mani: traMani([a.pugno, b.pugno], RIPOSO, lascia),
        remi: [[a.pugno, a.scalmo], [b.pugno, b.scalmo]],
        china: 0.13 * Math.sin(TAU * (d.fase - 0.1)) * (1 - d.fermo),
      };
    },
  };
}
export { BRENTA, POPPA };
