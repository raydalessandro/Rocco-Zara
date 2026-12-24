// I segni antichi: cerchi e conche tonde scavate nella pietra. La mano è una sola, in ogni luogo:
// quelli delle Coppelle, delle Pietre Incise e del blocco nel pozzo devono sembrare gli stessi.

import type { NomeLuce } from "../../../motore/contratti";
import { TAU } from "../../../motore/numeri";
import { tono } from "../../../attrezzi/mondo/tavolozza";

/** Centro (−1…1), raggio in frazione di `a`, quante conche; raggio 0 = una sola, grande, in mezzo. */
export type Cerchio = readonly [number, number, number, number];
/** Il disegno della pietra grande delle Coppelle. */
export const DISEGNO: readonly Cerchio[] = [[0, 0, 0, 1], [0, 0, 0.2, 7], [0, 0, 0.42, 13], [-0.68, 0.1, 0.13, 6], [0.7, -0.05, 0.13, 6]];

/**
 * Scava un disegno su una faccia di pietra. `a`: la mezza larghezza; `schiaccia`: quanto la faccia
 * è vista di taglio (1 = di fronte, 0.17 = coricata come alle Coppelle).
 */
export function segni(c: CanvasRenderingContext2D, luce: NomeLuce, o: { x: number; y: number; a: number; b: number; schiaccia: number; cerchi?: readonly Cerchio[]; forza?: number }): void {
  const t = tono(luce);
  const k0 = o.schiaccia;
  const conca = (px: number, py: number, R: number) => {
    const ry = R * Math.max(0.4, k0);
    for (const [col, s, dy] of [["#6f6658", 1, 0], ["#8d826e", 0.86, 0.1]] as const) {
      c.fillStyle = t(col);
      c.beginPath();
      c.ellipse(px, py + R * dy, R * s, ry * s, 0, 0, TAU);
      c.fill();
    }
    c.strokeStyle = t("#efe3c4");
    c.lineWidth = Math.max(1.4, R * 0.1);
    c.beginPath();
    c.ellipse(px, py + 1, R, ry, 0, 0.12 * Math.PI, 0.88 * Math.PI);
    c.stroke();
  };
  c.save();
  c.globalAlpha = o.forza ?? 1;
  for (const [cx, cy, k, n] of o.cerchi ?? DISEGNO)
    for (let i = 0; i < n; i++) {
      const u = (i / n) * TAU + k * 5;
      conca(o.x + (cx + Math.cos(u) * k) * o.a, o.y + cy * o.b + Math.sin(u) * k * o.a * k0, (k === 0 ? 0.07 : 0.034 + 0.02 * k) * o.a);
    }
  c.restore();
}
/** Un cerchio inciso, a solco: «cerchi dentro cerchi». */
export function anello(c: CanvasRenderingContext2D, luce: NomeLuce, x: number, y: number, R: number, schiaccia: number, g = 7, fino = 1): void {
  const t = tono(luce);
  c.save();
  c.lineCap = "round";
  for (const [col, w, dy] of [["#6f6658", 1, 0], ["#efe3c4", 0.34, 0.55]] as const) {
    c.strokeStyle = t(col);
    c.lineWidth = g * w;
    c.beginPath();
    c.ellipse(x, y + g * dy, R, R * schiaccia, 0, 0.6, 0.6 + TAU * fino);
    c.stroke();
  }
  c.restore();
}
