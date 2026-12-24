// Il cerchietto storto di Rocco: la stessa mano, da piccolo sull'abbeveratoio e adesso sulla
// riva del guado (ep09). Lo stesso disegno serve ai luoghi e all'inserto che lo incide.

import type { NomeLuce } from "../../../motore/contratti";
import { type P, TAU, clamp, curva } from "../../../motore/numeri";
import { tono } from "../../../attrezzi/mondo/tavolozza";

/** Storto: più largo da una parte, e chi l'ha fatto non è tornato proprio al punto di partenza. */
const GIRO: readonly P[] = curva(Array.from({ length: 17 }, (_, i): P => {
  const u = -1.9 + (i / 16) * (TAU + 0.16);
  const k = 1 + 0.1 * Math.sin(u * 2 + 0.7) + 0.06 * Math.sin(u * 3 + 2) + (i > 14 ? (i - 14) * 0.05 : 0);
  return [Math.cos(u) * k * 1.06, Math.sin(u) * k * 0.94];
}), 6);
/** `fatto` 0…1: quanto è già inciso. `R` in px. */
export function cerchietto(c: CanvasRenderingContext2D, l: NomeLuce, o: { x: number; y: number; R: number; fatto?: number; schiaccia?: number; nuovo?: boolean }): void {
  const n = Math.round(clamp(o.fatto ?? 1) * (GIRO.length - 1));
  if (n < 1) return;
  const t = tono(l);
  const g = o.R * 0.17;
  const via = (dy: number, w: number, col: string, al: number) => {
    c.beginPath();
    for (let i = 0; i <= n; i++) c.lineTo(o.x + GIRO[i][0] * o.R, o.y + dy + GIRO[i][1] * o.R * (o.schiaccia ?? 1));
    c.lineWidth = w;
    c.strokeStyle = t(col);
    c.globalAlpha = al;
    c.stroke();
  };
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  via(g * 0.45, g * 1.25, "#fff6dc", o.nuovo ? 0.95 : 0.6);
  via(0, g, o.nuovo ? "#7a6a55" : "#6a6056", 1);
  via(-g * 0.18, g * 0.42, "#423a38", 0.8);
  c.restore();
}
/** La punta che incide: dove sta il corno a `fatto`. */
export const punta = (o: { x: number; y: number; R: number; schiaccia?: number }, fatto: number): P => {
  const q = GIRO[Math.round(clamp(fatto) * (GIRO.length - 1))];
  return [o.x + q[0] * o.R, o.y + q[1] * o.R * (o.schiaccia ?? 1)];
};
