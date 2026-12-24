// La lastra coi cerchi di conche: la stessa mano alle Coppelle (ep03) e alle Pietre Incise (ep08).

import type { NomeLuce } from "../../../motore/contratti";
import { TAU, clamp, curva, dado, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";

export interface Lastra {
  x: number;
  y: number;
  a: number;
  b: number;
  spessore: number;
  seme: number;
  /** i cerchi di conche: centro (−1…1), raggio in frazione di `a`, quante; 0 = una sola, grande, in mezzo */
  cerchi: readonly (readonly [number, number, number, number])[];
}
export function lastra(c: CanvasRenderingContext2D, luce: NomeLuce, L: Lastra): void {
  const { x, y, a, b, spessore } = L;
  const t = tono(luce);
  const T = TAVOLOZZE[luce];
  const r = dado(L.seme);
  const piene = luce === "notteLuna" || luce === "notteTempesta" || luce === "albaLavata" || luce === "albaFredda";
  const bagnata = luce === "notteTempesta" || luce === "albaLavata";
  const giro = (dy: number, k = 1) => {
    const q = dado(L.seme + 1);
    const f = new Path2D();
    curva(Array.from({ length: 40 }, (_, i) => {
      const u = (i / 40) * TAU;
      const s = k * (0.955 + 0.012 * q() + 0.026 * Math.sin(u * 3 + L.seme) + 0.014 * Math.sin(u * 7 + L.seme * 2));
      return [x + Math.cos(u) * a * s, y + dy + Math.sin(u) * b * s];
    }), 5, true).forEach((p, i) => (i ? f.lineTo(p[0], p[1]) : f.moveTo(p[0], p[1])));
    f.closePath();
    return f;
  };
  c.fillStyle = "rgba(38,46,34,.45)";
  c.fill(giro(spessore + 16, 1.04));
  const sasso = (col: string) => t(bagnata ? mix(col, "#545b66", 0.36) : col);
  for (let d = spessore; d >= 0; d -= 3) {
    c.fillStyle = sasso(mix("#8d8371", "#55524f", d / spessore));
    c.fill(giro(d));
  }
  const sopra = giro(0);
  c.fillStyle = sasso("#b8ab92");
  c.fill(sopra);
  c.save();
  c.clip(sopra);
  for (let i = 0; i < (a * b) / 26; i++) {
    const px = x + (r() * 2 - 1) * a;
    const py = y + (r() * 2 - 1) * b;
    const s = clamp(0.5 + ((px - x) / a) * 0.3 * T.lato - ((py - y) / b) * 0.2 + (r() - 0.5) * 0.5);
    const licheni = Math.sin(px * 0.013 + L.seme) + Math.sin(py * 0.06 - px * 0.007) > 1.25;
    pennellata(c, px, py, 30 + r() * 56, 6 + r() * 7, (r() - 0.5) * 0.35, sasso(licheni ? mix("#9a9462", "#c4b878", r()) : mix("#938873", "#dccfae", s)), r, 0.5);
  }
  const conca = (px: number, py: number, R: number) => {
    const ry = R * 0.4;
    c.fillStyle = sasso("#6f6658");
    c.beginPath();
    c.ellipse(px, py, R, ry, 0, 0, TAU);
    c.fill();
    if (piene) {
      const g = c.createLinearGradient(px - R, 0, px + R, 0);
      const [sc, ch] = luce === "notteLuna" ? ["#93aeda", "#f6f8f4"] : [T.acqua[2][1], T.riflesso];
      g.addColorStop(T.lato > 0 ? 0 : 1, mix(sc, ch, 0.15));
      g.addColorStop(T.lato > 0 ? 1 : 0, mix(sc, ch, 0.8));
      c.fillStyle = g;
    } else c.fillStyle = sasso("#8d826e");
    c.beginPath();
    c.ellipse(px, py + R * 0.07, R * 0.88, ry * 0.8, 0, 0, TAU);
    c.fill();
    if (luce === "notteLuna") {
      // in ogni conca la sua luna
      c.fillStyle = "#fffdf0";
      c.beginPath();
      c.ellipse(px + R * 0.2, py + R * 0.04, R * 0.27, R * 0.13, 0, 0, TAU);
      c.fill();
    }
    c.strokeStyle = sasso("#e6dabb");
    c.lineWidth = Math.max(1.6, R * 0.09);
    c.beginPath();
    c.ellipse(px, py + 1, R, ry, 0, 0.12 * Math.PI, 0.88 * Math.PI);
    c.stroke();
  };
  for (const [cx, cy, k, n] of L.cerchi)
    for (let i = 0; i < n; i++) {
      const u = (i / n) * TAU + k * 5;
      const R = (k === 0 ? 0.07 : 0.034 + 0.02 * k) * a;
      conca(x + (cx + Math.cos(u) * k) * a, y + cy * b + Math.sin(u) * k * a * 0.17, R);
    }
  c.restore();
}
