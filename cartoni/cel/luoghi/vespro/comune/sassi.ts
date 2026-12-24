// I sassi del lago: i massi tondi, levigati, e la ghiaia della riva.

import type { NomeLuce } from "../../../motore/contratti";
import { type P, TAU, clamp, dado, lerp, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";

type C = CanvasRenderingContext2D;

export interface MassoTondo {
  x: number;
  /** la linea dell'acqua, o la terra */
  y: number;
  w: number;
  h: number;
  seme: number;
  /** sta nell'acqua: piede bagnato e filo di luce */
  acqua?: boolean;
  /** la cima spianata, dove si sta in piedi: 0 tonda … 1 piatta */
  piatto?: number;
  /** quanto l'acqua gli gira attorno, sotto la linea */
  pancia?: number;
}
/** Il contorno di un masso: la quota della sua cima in x. */
export function cima(m: MassoTondo, x: number): number {
  const u = clamp((x - m.x) / (m.w / 2), -1, 1);
  const e = 2 + (m.piatto ?? 0.3) * 3;
  const gobba = Math.sin(u * 2.4 + m.seme) * 0.05 * (1 - Math.abs(u));
  return m.y - m.h * (Math.pow(1 - Math.pow(Math.abs(u), e), 1 / 2.1) + gobba);
}
/** La parte del masso che sta sopra la sua linea: serve a tenere l'acqua dietro. */
export const contorno = (m: MassoTondo): P[] => Array.from({ length: 25 }, (_, i) => {
  const x = m.x + (i / 24 - 0.5) * m.w;
  return [x, cima(m, x)];
});
/** Un rettangolo, per lo stesso scopo: assi, case. */
export const riquadro = (da: number, a: number, y0: number, y1: number): P[] => [[da, y0], [a, y0], [a, y1], [da, y1]];
export function massoTondo(c: C, luce: NomeLuce, m: MassoTondo): void {
  const t = tono(luce);
  const T = TAVOLOZZE[luce];
  const q = dado(m.seme);
  const giu = m.pancia ?? m.w * 0.07;
  const f = new Path2D();
  const N = 48;
  for (let i = 0; i <= N; i++) {
    const x = m.x + (i / N - 0.5) * m.w;
    f.lineTo(x, cima(m, x));
  }
  f.ellipse(m.x, m.y, m.w / 2, giu, 0, 0, Math.PI);
  f.closePath();
  if (!m.acqua) {
    c.save();
    c.translate(m.x - m.w * 0.06 * T.lato, m.y + giu * 0.7);
    c.scale(m.w * 0.62, giu + 16);
    const og = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    og.addColorStop(0, "rgba(40,40,44,.6)");
    og.addColorStop(0.7, "rgba(40,40,44,.4)");
    og.addColorStop(1, "rgba(40,40,44,0)");
    c.fillStyle = og;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  c.fillStyle = t("#77716b");
  c.fill(f);
  c.save();
  c.clip(f);
  const g = clamp(m.w / 420, 0.35, 1.5);
  const n = Math.round((m.w * (m.h + giu)) / (120 * g));
  const bagnata = luce === "notteTempesta" || luce === "albaLavata" ? 0.35 : 0;
  for (let i = 0; i < n; i++) {
    const u = q() * 2 - 1;
    const x = m.x + (u * m.w) / 2;
    const y0 = cima(m, x);
    const v = q();
    const y = lerp(y0, m.y + giu, v);
    // la luce gira attorno al sasso: forte in cima dal lato del sole, spenta sotto
    const nx = u;
    const ny = 1 - v * 1.5;
    const l = clamp(0.4 + nx * T.lato * 0.34 + ny * 0.36 + (q() - 0.5) * 0.16);
    const macchia = Math.sin(x * 0.021 + m.seme) + Math.sin(y * 0.033 - x * 0.012 + m.seme * 2);
    const base = l > 0.66 ? mix("#b9a688", "#f0dcae", (l - 0.66) * 3) : l > 0.36 ? mix("#837868", "#b9a688", (l - 0.36) * 3.3) : mix("#4d4c55", "#837868", l * 2.7);
    const col = mix(base, macchia > 0.7 ? "#a87a4c" : macchia < -0.8 ? "#6c7a88" : "#8f8a72", clamp(Math.abs(macchia) - 0.4) * 0.34);
    const tang = Math.atan2(cima(m, x + 8) - cima(m, x - 8), 16) * (1 - v * 0.7);
    pennellata(c, x, y, (30 + q() * 34) * g, 9 * g, tang + (q() - 0.5) * 0.35, t(mix(col, "#3f4450", bagnata * 0.6)), q, 0.55);
  }
  if (m.acqua) {
    // la fascia bagnata, più scura
    const gr = c.createLinearGradient(0, m.y - 34 * g, 0, m.y + giu);
    gr.addColorStop(0, "rgba(34,38,44,0)");
    gr.addColorStop(0.5, "rgba(34,38,44,.55)");
    gr.addColorStop(1, "rgba(34,38,44,.7)");
    c.fillStyle = gr;
    c.fillRect(m.x - m.w / 2, m.y - 34 * g, m.w, giu + 40 * g);
  }
  c.restore();
  if (m.acqua) {
    c.strokeStyle = T.riflesso;
    c.globalAlpha = 0.6;
    c.lineWidth = 2.6 * g;
    c.beginPath();
    c.ellipse(m.x, m.y + 2, m.w / 2 + 2, giu + 1, 0, 0.1, Math.PI - 0.1);
    c.stroke();
    c.globalAlpha = 1;
  }
}

/** La ghiaia: sassi piccoli e tondi, più grandi verso di noi. `dove` dice se in un punto ce n'è (0…1). */
export function ghiaia(c: C, luce: NomeLuce, o: { da: number; a: number; alto: (x: number) => number; fondo: number; seme: number; dove?: (x: number, y: number) => number; fitta?: number }): void {
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  const r = dado(o.seme);
  const media = o.fondo - o.alto((o.da + o.a) / 2);
  // la terra sotto
  for (let i = 0; i < ((o.a - o.da) * media) / 420; i++) {
    const x = lerp(o.da, o.a, r());
    const a = o.alto(x);
    const v = r();
    const y = lerp(a, o.fondo, v);
    if (r() > (o.dove?.(x, y) ?? 1)) continue;
    pennellata(c, x, y, 70 + r() * 90, 12 + v * 16, (r() - 0.5) * 0.12, t(mix(mix("#a08f72", "#d8c698", 0.5 + 0.3 * Math.sin(x * 0.0043 + y * 0.012) + (r() - 0.5) * 0.4), "#776c5c", v * 0.45)), r, 0.6);
  }
  const L: P[] = [];
  const n = ((o.a - o.da) * media * (o.fitta ?? 1)) / 330;
  for (let i = 0; i < n; i++) {
    const x = lerp(o.da, o.a, r());
    const a = o.alto(x);
    const v = Math.pow(r(), 1.25);
    const y = lerp(a, o.fondo, v);
    if (r() > (o.dove?.(x, y) ?? 1)) continue;
    // a banchi: dove l'acqua ne ha portati tanti e dove è rimasta la sabbia
    if (r() > 0.42 + 0.6 * clamp(0.5 + 0.5 * Math.sin(x * 0.0051 - y * 0.016 + o.seme) + 0.3 * Math.sin(x * 0.013 + y * 0.01))) continue;
    L.push([x, y, (3.5 + v * 15) * (0.5 + Math.pow(r(), 2) * 1.5), r(), r()]);
  }
  L.sort((p, q) => p[1] - q[1]);
  const tinte = ["#9b9486", "#b5a88e", "#8a8780", "#c7b594", "#7f7a76", "#a98f72"];
  for (const [x, y, R, k, a] of L) {
    const col = tinte[(k * tinte.length) | 0];
    const s = 0.56 + 0.12 * a;
    c.fillStyle = "rgba(48,44,44,.42)";
    c.beginPath();
    c.ellipse(x - R * 0.12 * lato, y + R * 0.26, R * 1.08, R * s, 0, 0, TAU);
    c.fill();
    c.fillStyle = t(mix(col, "#5a5654", 0.35));
    c.beginPath();
    c.ellipse(x, y, R, R * s, (a - 0.5) * 0.6, 0, TAU);
    c.fill();
    c.fillStyle = t(mix(col, "#f4e4c0", 0.3));
    c.beginPath();
    c.ellipse(x + R * 0.12 * lato, y - R * 0.14, R * 0.78, R * s * 0.66, (a - 0.5) * 0.6, 0, TAU);
    c.fill();
  }
}

/** L'orlo dell'acqua sulla ghiaia: sassi bagnati, poi il filo chiaro dell'onda. */
export function bagnasciuga(c: C, luce: NomeLuce, riva: (x: number) => number, da: number, a: number): void {
  const T = TAVOLOZZE[luce];
  const r = dado(577);
  const pend = (x: number) => Math.atan((riva(x + 20) - riva(x - 20)) / 40);
  for (let i = 0; i < (a - da) * 0.5; i++) {
    const x = lerp(da, a, r());
    const v = r();
    pennellata(c, x, riva(x) + 4 + v * v * 44, 50 + r() * 60, 7, pend(x), mix(tono(luce)("#5e574e"), T.acqua[1][1], 0.25 + r() * 0.3), r, 0.42 * (1 - v));
  }
  for (let i = 0; i < (a - da) * 0.05; i++) {
    const x = lerp(da, a, r());
    pennellata(c, x, riva(x) + (r() - 0.5) * 7, 40 + r() * 70, 2.2, pend(x), T.riflesso, r, 0.42);
  }
}
