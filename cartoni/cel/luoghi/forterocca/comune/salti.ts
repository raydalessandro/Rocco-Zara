// L'acqua della Conca: i salti da una vasca all'altra, la schiuma al piede, l'aria bagnata.

import type { Fotogramma, NomeLuce, Penna } from "../../../motore/contratti";
import { TAU, clamp, dado, lerp, mix, rgba } from "../../../motore/numeri";
import { pennellata, sfuma } from "../../../motore/pittura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { tempoAria } from "../../../attrezzi/mondo/vento";

type C = CanvasRenderingContext2D;

export interface Salto {
  /** la bocca, in alto, e quanto si apre cadendo */
  x: number;
  w: number;
  y0: number;
  y1: number;
  seme: number;
  /** quanto si allarga al piede (1 = dritto) */
  apre?: number;
  /** quanta acqua, 0…1 */
  forza?: number;
}
const bianco = (luce: NomeLuce) => mix("#f4f8f8", TAVOLOZZE[luce].riflesso, 0.4);

/** Il velo dipinto: sotto a quello che si muove. */
export function salto(c: C, luce: NomeLuce, o: Salto): void {
  const r = dado(o.seme);
  const T = TAVOLOZZE[luce];
  const t = tono(luce);
  const H = o.y1 - o.y0;
  const n = Math.round((o.w * H) / clamp(o.w * 2.2, 60, 520)) + 30;
  const g = c.createLinearGradient(0, o.y0, 0, o.y1);
  g.addColorStop(0, sfuma(T.acqua, 0.55));
  g.addColorStop(0.25, mix(sfuma(T.acqua, 0.35), bianco(luce), 0.4));
  g.addColorStop(1, mix(sfuma(T.acqua, 0.2), bianco(luce), 0.6));
  c.fillStyle = g;
  const a = o.apre ?? 1.12;
  c.beginPath();
  c.moveTo(o.x - o.w / 2, o.y0);
  c.lineTo(o.x + o.w / 2, o.y0);
  c.lineTo(o.x + (o.w / 2) * a, o.y1);
  c.lineTo(o.x - (o.w / 2) * a, o.y1);
  c.fill();
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1;
    const v = r();
    pennellata(c, o.x + (u * o.w * 0.48) * lerp(1, a, v), o.y0 + H * (0.06 + v * 0.88), H * (0.14 + r() * 0.2), Math.min(9, o.w * 0.04) + 1, Math.PI / 2 - u * (a - 1) * 0.4, r() < 0.62 ? bianco(luce) : t("#6d93a4"), r, 0.36);
  }
}
/** L'acqua che cade: fili che scendono, e la schiuma che ribolle al piede. */
export function saltoVivo({ c }: Penna, f: Fotogramma, o: Salto): void {
  const forza = o.forza ?? 1;
  if (f.fuoco === "figure" || forza <= 0) return;
  const t = tempoAria(f);
  const r = dado(o.seme + 77);
  const H = o.y1 - o.y0;
  const a = o.apre ?? 1.12;
  const col = bianco(f.fondale);
  // quanto ci mette a cadere: un salto alto è lento anche da vicino, così l'occhio lo segue
  const giro = 0.55 + Math.sqrt(H) * 0.035;
  c.save();
  c.lineCap = "round";
  const n = Math.round(clamp(o.w * 0.28 + 8, 10, 90));
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1;
    const v = (t / (giro * (0.85 + r() * 0.4)) + r()) % 1;
    const y = o.y0 + H * v * (0.45 + 0.55 * v);
    const l = H * (0.05 + 0.12 * v);
    c.globalAlpha = forza * 0.6 * clamp(v * 5) * clamp((1 - v) * 6) * (0.5 + r() * 0.5);
    c.strokeStyle = r() < 0.75 ? col : TAVOLOZZE[f.fondale].acqua[1][1];
    c.lineWidth = clamp(o.w * 0.02, 1.2, 8) * (0.6 + r() * 0.8);
    const x = o.x + ((u * o.w) / 2) * 0.96 * lerp(1, a, v);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + u * l * (a - 1), Math.min(o.y1, y + l));
    c.stroke();
  }
  spuma(c, f, { x: o.x, y: o.y1, w: o.w * a, h: clamp(H * 0.12, 6, 46), seme: o.seme + 79, forza });
  c.restore();
}
/** La schiuma al piede di un salto, e il fumo d'acqua che ne sale. */
export function spuma(c: C, f: Fotogramma, o: { x: number; y: number; w: number; h: number; seme: number; forza: number }): void {
  const t = tempoAria(f);
  const r = dado(o.seme);
  const col = bianco(f.fondale);
  const n = Math.round(clamp(o.w * 0.16 + 8, 8, 70));
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1;
    const v = (t * (0.5 + r() * 0.4) + r()) % 1;
    const R = o.h * (0.24 + 0.5 * v) * (0.6 + r() * 0.7);
    c.globalAlpha = o.forza * 0.5 * Math.sin(v * Math.PI);
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(o.x + u * o.w * (0.5 + 0.1 * v), o.y - v * o.h * 0.5 + o.h * 0.1, R * 1.7, R * 0.8, 0, 0, TAU);
    c.fill();
  }
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, rgba(col, 0.34 * o.forza));
  g.addColorStop(1, rgba(col, 0));
  c.globalAlpha = 0.8 + 0.2 * Math.sin(t * 0.7 + o.seme);
  c.save();
  c.translate(o.x, o.y - o.h * 0.6);
  c.scale(o.w * 0.75 + o.h * 2, o.h * 2.4);
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
