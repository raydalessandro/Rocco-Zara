// I banchi dei mercati della Conca e dell'Orlo: assi su cavalletti, una tenda, e la merce sopra.

import type { NomeLuce } from "../../../motore/contratti";
import { TAU, clamp, dado, lerp, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { palo, trave } from "../../vespro/comune/legni";

type C = CanvasRenderingContext2D;
export type Merce = "pesce" | "corde" | "ceste" | "castagne" | "pelli" | "frutta" | "niente";

/** Una cesta di vimini; `piena`: il colore di quello che c'è dentro. */
export function cesta(c: C, luce: NomeLuce, x: number, y: number, w: number, seme: number, piena?: readonly string[]): void {
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  const r = dado(seme);
  const h = w * 0.62;
  if (piena) for (let i = 0; i < 26; i++) {
    const u = r() * 2 - 1;
    c.fillStyle = t(piena[(r() * piena.length) | 0]);
    c.beginPath();
    c.ellipse(x + u * w * 0.42, y - h - (1 - u * u) * w * 0.13 * r(), w * 0.085, w * 0.065, r(), 0, TAU);
    c.fill();
  }
  const f = new Path2D();
  f.moveTo(x - w / 2, y - h);
  f.quadraticCurveTo(x, y - h + w * 0.1, x + w / 2, y - h);
  f.quadraticCurveTo(x + w * 0.47, y - h * 0.3, x + w * 0.38, y);
  f.quadraticCurveTo(x, y + w * 0.05, x - w * 0.38, y);
  f.quadraticCurveTo(x - w * 0.47, y - h * 0.3, x - w / 2, y - h);
  c.fillStyle = t("#6b4d31");
  c.fill(f);
  c.save();
  c.clip(f);
  const file = 8;
  for (let j = 0; j < file; j++)
    for (let i = 0; i < 14; i++) {
      const u = (i + (j % 2) / 2) / 14 - 0.46;
      const k = clamp(0.5 + u * lato * 0.9 + (r() - 0.5) * 0.3);
      pennellata(c, x + u * w * 1.02, y - h * (0.03 + (j + 0.4) / file) + w * 0.05 * (1 - 4 * u * u), w * 0.075, h * 0.1, 0.12 * u, t(mix("#8a6238", "#e2bb78", k)), r, 0.9);
    }
  c.restore();
  c.strokeStyle = t("#c79b5d");
  c.lineWidth = Math.max(2, w * 0.045);
  c.beginPath();
  c.moveTo(x - w / 2, y - h);
  c.quadraticCurveTo(x, y - h + w * 0.1, x + w / 2, y - h);
  c.stroke();
}
/** Una corda arrotolata, coricata. */
export function rotolo(c: C, luce: NomeLuce, x: number, y: number, w: number, seme: number): void {
  const t = tono(luce);
  const r = dado(seme);
  for (let j = 0; j < 4; j++) {
    for (const [col, g, dy] of [["#6e5334", 1, 0], ["#cda56c", 0.62, -0.2]] as const) {
      c.strokeStyle = t(mix(col, "#e6c88e", r() * 0.2));
      c.lineWidth = w * 0.1 * g;
      c.beginPath();
      c.ellipse(x + (r() - 0.5) * w * 0.04, y - j * w * 0.075 + dy * w * 0.05, w * 0.42, w * 0.15, 0, 0, TAU);
      c.stroke();
    }
  }
}
/** Una tenda a strisce, tesa tra due pali; il bordo a festoni. */
export function tenda(c: C, luce: NomeLuce, o: { x: number; y: number; w: number; h: number; seme: number; tinte: readonly [string, string] }): void {
  const t = tono(luce);
  const r = dado(o.seme);
  const n = Math.max(5, Math.round(o.w / 76));
  const P = (i: number, v: number): [number, number] => {
    const u = i / n - 0.5;
    return [o.x + u * o.w * lerp(0.9, 1.06, v), o.y - o.h * (1 - v) + Math.sin((i / n) * Math.PI) * o.h * 0.1];
  };
  for (let i = 0; i < n; i++) {
    const col = o.tinte[i % 2];
    const [a, b, d, e] = [P(i, 0), P(i + 1, 0), P(i + 1, 1), P(i, 1)];
    c.fillStyle = t(col);
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
    c.lineTo(d[0], d[1]);
    c.quadraticCurveTo((d[0] + e[0]) / 2, d[1] + o.h * 0.3, e[0], e[1]);
    c.fill();
    for (let j = 0; j < 9; j++) {
      const v = r();
      pennellata(c, lerp(lerp(a[0], b[0], 0.5), lerp(e[0], d[0], 0.5), v) + (r() - 0.5) * (o.w / n) * 0.5, lerp(a[1], e[1], v), o.h * 0.4, (o.w / n) * 0.16, Math.PI / 2, t(mix(col, r() < 0.5 ? "#fff3d2" : "#4d3c3a", 0.2)), r, 0.45);
    }
  }
}
export interface Banco {
  x: number;
  /** la terra */
  y: number;
  w: number;
  h?: number;
  seme: number;
  merce: Merce;
  tinte?: readonly [string, string];
  /** niente tenda */
  scoperto?: boolean;
}
export const altoBanco = (b: Banco): number => b.y - (b.h ?? 215);
export function banco(c: C, luce: NomeLuce, o: Banco): void {
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  const r = dado(o.seme);
  const Y = altoBanco(o);
  const [a, b] = [o.x - o.w / 2, o.x + o.w / 2];
  c.fillStyle = "rgba(48,40,44,.32)";
  c.beginPath();
  c.ellipse(o.x + 20 * lato, o.y + 2, o.w * 0.56, 30, 0, 0, TAU);
  c.fill();
  if (!o.scoperto) for (const x of [a + 14, b - 14]) palo(c, luce, x, Y - 430, o.y - 34, 20, r);
  // il buio sotto il banco: ci si nascondono le cose
  c.fillStyle = "rgba(42,34,38,.55)";
  c.fillRect(a + 16, Y + 20, o.w - 32, o.y - Y - 34);
  for (const x of [a + 40, b - 40]) {
    trave(c, luce, [x - 26, Y + 20], [x + 26, o.y], 20, 0.5, r);
    trave(c, luce, [x + 26, Y + 20], [x - 26, o.y], 20, 0.62, r);
  }
  // il piano
  const F = 62;
  c.fillStyle = t("#a98562");
  c.beginPath();
  c.moveTo(a + 24, Y - F);
  c.lineTo(b - 24, Y - F);
  c.lineTo(b + 12, Y);
  c.lineTo(a - 12, Y);
  c.fill();
  for (let i = 0; i < o.w / 9; i++) pennellata(c, lerp(a + 40, b - 40, r()), Y - r() * F, 90, 7, 0, t(mix("#86654a", "#d9b78c", r())), r, 0.5);
  trave(c, luce, [a - 12, Y + 12], [b + 12, Y + 12], 26, 0.55, r);
  const m = o.merce;
  if (m === "ceste" || m === "castagne" || m === "frutta") {
    const cosa = m === "castagne" ? ["#6b3a22", "#8b4c2a", "#a9653a"] : m === "frutta" ? ["#c0563a", "#d99a3c", "#8d9b48"] : undefined;
    const n = Math.max(2, Math.round(o.w / 190));
    for (let i = 0; i < n; i++) cesta(c, luce, a + ((i + 0.5) * o.w) / n + (r() - 0.5) * 20, Y - 14 - r() * 20, 128 + r() * 34, o.seme + i, cosa);
  }
  if (m === "corde") for (let i = 0; i < o.w / 170; i++) rotolo(c, luce, a + 90 + i * 170, Y - 24, 140, o.seme + i);
  if (m === "pesce")
    for (let i = 0; i < o.w / 46; i++) {
      const x = a + 50 + r() * (o.w - 100);
      const y = Y - 12 - r() * 42;
      c.save();
      c.translate(x, y);
      c.rotate((r() - 0.5) * 0.5);
      for (const [col, k, dy] of [["#5f7684", 1, 0], ["#cfdadb", 0.7, 4]] as const) {
        c.fillStyle = t(col);
        c.beginPath();
        c.ellipse(0, dy, 46 * k, 13 * k, 0, 0, TAU);
        c.moveTo(38, 0);
        c.lineTo(64, -13);
        c.lineTo(64, 13);
        if (k === 1) c.fill();
        else {
          c.beginPath();
          c.ellipse(0, dy, 40, 7, 0, 0, TAU);
          c.fill();
        }
      }
      c.restore();
    }
  if (m === "pelli")
    for (let i = 0; i < o.w / 120; i++) {
      const x = a + 70 + i * 118;
      const col = ["#8a6a4c", "#6b5546", "#b08d63", "#9c8f80"][i % 4];
      c.fillStyle = t(col);
      c.beginPath();
      c.ellipse(x, Y - 26, 64, 38, 0, Math.PI, 0);
      c.lineTo(x + 58, Y + 54);
      c.quadraticCurveTo(x, Y + 78, x - 58, Y + 54);
      c.fill();
      for (let j = 0; j < 60; j++) pennellata(c, x + (r() - 0.5) * 104, Y - 40 + r() * 100, 24, 4, Math.PI / 2 + (r() - 0.5) * 0.5, t(mix(col, r() < 0.5 ? "#f0dcb4" : "#3c2f2a", 0.24)), r, 0.6);
    }
  if (!o.scoperto) tenda(c, luce, { x: o.x, y: Y - 330, w: o.w + 60, h: 120, seme: o.seme + 40, tinte: o.tinte ?? ["#b4603f", "#e8d5a8"] });
}
