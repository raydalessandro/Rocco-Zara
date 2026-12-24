// I colli del lago d'autunno: boschi che girano all'oro e alla ruggine, alberi vicini, canne.

import type { NomeLuce } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { type P, TAU, clamp, dado, lerp, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { type Quota, foschia, legno, profilo, sotto } from "../../../attrezzi/mondo/natura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { stendiAcqua, rimanda, rompi } from "./acqua";

type C = CanvasRenderingContext2D;

/** Ombra, mezza e luce di una chioma. */
type Chioma = readonly [string, string, string];
export const VERDE: Chioma = ["#34503f", "#5d7848", "#a5a956"];
export const ORO: Chioma = ["#7d5a2c", "#c08a38", "#f0c763"];
export const RUGGINE: Chioma = ["#6d3f2a", "#a96334", "#e09a4e"];
export const OLIVA: Chioma = ["#5a5a30", "#90893f", "#cdbd62"];
const ABETE: Chioma = ["#243f3a", "#3c5f4c", "#7d9560"];
/** Dove l'autunno è già passato: a macchie larghe, non un albero sì e uno no. */
const autunno = (x: number, y: number, s: number) => 0.5 + 0.3 * Math.sin(x * 0.0061 + s) + 0.28 * Math.sin(x * 0.017 - y * 0.021 + s * 2.3) + 0.12 * Math.sin(x * 0.043 + y * 0.03);

/** Un colle coperto di bosco. `velo`: quanta aria c'è in mezzo (0 vicino … 1 lontano). */
export function colle(c: C, luce: NomeLuce, o: { pts: readonly P[]; base: number; scala: number; velo: number; seme: number; caldo?: number; fitto?: number }): void {
  const t = tono(luce);
  const { lato, foschia: F } = TAVOLOZZE[luce];
  const alt = profilo(o.pts);
  const da = o.pts[0][0];
  const a = o.pts[o.pts.length - 1][0];
  const r = dado(o.seme);
  const s = o.scala;
  const aria = (col: string, y: number) => mix(t(col), F.colore, clamp(o.velo * (0.75 + 0.5 * clamp((y - alt((da + a) / 2)) / 300))));
  sotto(c, da, a, (x) => alt(x) + 3 * s, o.base, aria("#46583f", o.base - 80));
  let area = 0;
  for (let x = da; x < a; x += 40) area += Math.max(0, o.base - alt(x)) * 40;
  const L: number[][] = [];
  const n = (area / (460 * s * s)) * (o.fitto ?? 1);
  for (let i = 0; i < n; i++) {
    const x = lerp(da, a, r());
    const y0 = alt(x);
    if (o.base - y0 < 4) continue;
    L.push([x, y0 + Math.pow(r(), 0.85) * (o.base - y0), r(), r()]);
  }
  L.sort((p, q) => p[1] - q[1]);
  for (const [x, y, k, g] of L) {
    const h = (22 + 20 * g) * s;
    const pend = (alt(x + 40) - alt(x - 40)) / 80;
    const m = autunno(x, y, o.seme) + (o.caldo ?? 0);
    const abete = k < 0.24;
    const col = abete ? ABETE : m > 0.78 ? (k > 0.62 ? RUGGINE : ORO) : m > 0.6 && k > 0.6 ? ORO : VERDE;
    const costa = clamp(0.5 + pend * lato * 0.9);
    for (let i = 0; i < 9; i++) {
      const v = i / 8;
      const largo = abete ? (1 - v) * h * 0.34 : Math.sqrt(Math.max(0.05, 1 - Math.pow(v * 1.8 - 0.8, 2))) * h * 0.46;
      const dx = (r() * 2 - 1) * largo;
      const sole = clamp(0.12 + costa * 0.35 + v * 0.36 + ((dx * lato) / (h * 0.5)) * 0.35 + (r() - 0.5) * 0.2);
      pennellata(c, x + dx, y - v * h * 0.95, (abete ? 9 : 12) * s, (abete ? 5 : 8) * s, abete ? dx * 0.05 : r() * TAU, aria(sole < 0.5 ? mix(col[0], col[1], sole * 2) : mix(col[1], col[2], sole * 2 - 1), y), r, 0.72);
    }
  }
}

/** Un albero d'autunno vicino. `s` ≈ altezza. */
export function alberoDAutunno(c: C, luce: NomeLuce, x: number, y: number, s: number, seme: number, col: Chioma = ORO): void {
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  const r = dado(seme);
  const tronco = (k: number) => t(mix("#4b3c34", "#a48b70", k));
  const punte = legno(c, tronco, [x, y], -Math.PI / 2 + (r() - 0.5) * 0.14, s * 0.42, s * 0.046, r, 3, lato);
  // la chioma: tante nubi di foglie attorno alle punte dei rami e in mezzo
  const cx = punte.reduce((q, p) => q + p[0], 0) / punte.length;
  const cy = punte.reduce((q, p) => q + p[1], 0) / punte.length - s * 0.05;
  const nubi: number[][] = punte.map((p) => [p[0], p[1], s * (0.085 + r() * 0.05)]);
  for (let i = 0; i < 12; i++) {
    const a = r() * TAU;
    const d = Math.sqrt(r());
    nubi.push([cx + Math.cos(a) * d * s * 0.24, cy + Math.sin(a) * d * s * 0.2, s * (0.09 + r() * 0.05)]);
  }
  nubi.sort((p, q) => q[2] - p[2]);
  const foglie = (L: number[][], buio: number, n: number, g: number, al: number) => {
    for (const [nx, ny, R] of L)
      for (let i = 0; i < n; i++) {
        const a = r() * TAU;
        const d = Math.pow(r(), 0.6) * R;
        const px = nx + Math.cos(a) * d;
        const py = ny + Math.sin(a) * d * 0.86;
        const sole = clamp(0.46 + ((px - cx) / s) * lato * 0.7 - ((py - cy) / s) * 0.75 + (Math.cos(a) * lato * 0.2 - Math.sin(a) * 0.26) * (d / R) + (r() - 0.5) * 0.26 - buio);
        pennellata(c, px, py, s * g * 1.7, s * g, a + 1.2 + (r() - 0.5), t(sole < 0.5 ? mix(col[0], col[1], sole * 2) : mix(col[1], col[2], sole * 2 - 1)), r, al);
      }
  };
  foglie(nubi, 0.3, 46, 0.017, 0.85);
  foglie(nubi, 0.02, 74, 0.0085, 0.92);
}

export interface VistaLago {
  w: number;
  h: number;
  or: number;
  /** fin dove arriva l'acqua dipinta di questo strato */
  fondo?: number;
  /** le rive che si stringono: due colli più vicini, uno per parte */
  stretta?: boolean;
  /** senza i colli bassi in mezzo: lago aperto */
  largo?: boolean;
  seme?: number;
}
/** Il lago in fondo: monti velati, colli boscosi coi loro riflessi, l'acqua fino a noi. */
export function dipingiLago(luce: NomeLuce, V: VistaLago): HTMLCanvasElement {
  const { w, h, or } = V;
  // lo strato è lontano: tre quarti di grandezza bastano
  const q = 0.75;
  const nuova = () => {
    const k = tela(w * q, h * q);
    const c = contesto(k);
    c.scale(q, q);
    return [k, c] as const;
  };
  const s = V.seme ?? 0;
  const fondo = V.fondo ?? h;
  const onda = (n: number, f: (i: number) => number): P[] => Array.from({ length: n + 1 }, (_, i) => [(-0.03 + (1.06 * i) / n) * w, or - f(i)]);
  const r = dado(61 + s);
  const [K, C1] = nuova();
  // i monti, solo aria
  colle(C1, luce, { pts: onda(13, () => 190 + r() * 150), base: or + 2, scala: 1.0, velo: 0.72, seme: 201 + s, fitto: 1.3 });
  colle(C1, luce, { pts: onda(10, () => 96 + r() * 120), base: or + 3, scala: 0.85, velo: 0.46, seme: 205 + s, fitto: 1.3 });
  if (!V.largo) colle(C1, luce, { pts: onda(9, (i) => 26 + r() * 74 + (i < 3 ? 34 : 0)), base: or + 6, scala: 0.9, velo: 0.24, seme: 211 + s, caldo: 0.1 });
  if (V.stretta) {
    colle(C1, luce, { pts: [[-60, or - 520], [w * 0.14, or - 480], [w * 0.27, or - 350], [w * 0.37, or - 170], [w * 0.455, or + 26]], base: or + 30, scala: 1.4, velo: 0.14, seme: 217, caldo: 0.14 });
    colle(C1, luce, { pts: [[w * 0.545, or + 22], [w * 0.62, or - 130], [w * 0.72, or - 300], [w * 0.86, or - 440], [w + 60, or - 500]], base: or + 26, scala: 1.4, velo: 0.17, seme: 221, caldo: 0.06 });
  }
  const [k, c] = nuova();
  stendiAcqua(c, luce, { da: -10, a: w + 10, or: or, fondo, seme: 227 + s });
  rimanda(c, K, { w, h, y: or + (V.stretta ? 24 : 5), giu: V.stretta ? 330 : 190, forza: 0.62, schiaccia: 0.95 });
  rompi(c, luce, { da: 0, a: w, or: or + 4, fondo: or + 300, seme: 231 + s, n: w * 0.16 });
  c.drawImage(K, 0, 0, w, h);
  foschia(c, luce, w, or, 110, 70);
  return k;
}
export type { Quota };
