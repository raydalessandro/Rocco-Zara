// L'acqua che si muove: increspature, luccichii di sole, cerchi di pioggia, nebbia bassa.

import type { Fotogramma, Penna } from "../../../motore/contratti";
import { type P, TAU, clamp, dado, lerp, rgba } from "../../../motore/numeri";
import { TAVOLOZZE } from "./tavolozza";
import { tempoAria } from "./vento";

export interface Specchio {
  or: number;
  fondo: number;
  /** i bordi dell'acqua a una quota */
  da(y: number): number;
  a(y: number): number;
  seme: number;
  /** quante increspature */
  n: number;
  /** quanto sono grandi da vicino */
  scala?: number;
  /** «mille luccichii insieme»: oltre 0,8 di `luccichii` si accendono altrettante scaglie in più, questo tanto per ogni increspatura */
  mille?: number;
  /** quello che sta davanti all'acqua (massi, assi, case): qui sopra le increspature non passano */
  davanti?: readonly (readonly P[])[];
}
const visto = new Map<number, number[][]>();
function punti(S: Specchio): number[][] {
  let L = visto.get(S.seme);
  if (!L) {
    const r = dado(S.seme);
    L = Array.from({ length: S.n }, () => [r(), Math.pow(r(), 1.5), r() * TAU, r(), r()]);
    visto.set(S.seme, L);
  }
  return L;
}
export function acquaViva({ c }: Penna, f: Fotogramma, S: Specchio): void {
  if (f.fuoco === "figure") return; // sfocato: basta quella dipinta
  const T = TAVOLOZZE[f.fondale];
  const t = tempoAria(f);
  const { vento, verso, pioggia, luccichii } = f.meteo;
  const s = S.scala ?? 1;
  c.save();
  for (const D of S.davanti ?? []) {
    const buco = new Path2D();
    buco.rect(-2000, -2000, 12000, 6000);
    D.forEach((p, i) => (i ? buco.lineTo(p[0], p[1]) : buco.moveTo(p[0], p[1])));
    buco.closePath();
    c.clip(buco, "evenodd");
  }
  c.lineCap = "round";
  for (const [u, v, fase, k, m] of punti(S)) {
    const y = lerp(S.or + 4, S.fondo, v);
    const da = S.da(y);
    const a = S.a(y);
    if (a - da < 20) continue;
    const giro = (((u + (verso * t * (0.004 + 0.014 * vento)) / (0.5 + v)) % 1) + 1) % 1;
    const x = lerp(da + 10, a - 10, giro);
    // sfuma ai bordi, così niente compare o sparisce di colpo
    const orlo = clamp(Math.min(giro, 1 - giro) * 14);
    const l = (14 + 70 * v * (0.5 + k)) * s;
    const onda = Math.sin(t * (1.1 + k) + fase);
    const chiara = k < 0.55;
    c.globalAlpha = orlo * (0.1 + 0.2 * vento + 0.16 * onda * onda) * (chiara ? 1 : 0.7);
    c.strokeStyle = chiara ? T.riflesso : "#2f5f7c";
    c.lineWidth = (1 + 3.4 * v) * s;
    c.beginPath();
    c.moveTo(x - l, y);
    c.quadraticCurveTo(x, y + (2 + 5 * v) * onda * (0.4 + vento), x + l, y);
    c.stroke();
    if (luccichii > 0 && m < 0.8) {
      // il sole sull'acqua: scaglie che si accendono e si spengono, piano
      const b = Math.pow(Math.max(0, Math.sin(t * (1.3 + k * 1.6) + fase * 3)), 3) * luccichii;
      if (b > 0.05) {
        c.globalAlpha = orlo * b;
        c.fillStyle = "#fffbe8";
        c.beginPath();
        c.ellipse(x + 30 * m, y - 2, (3 + 13 * v) * s, (1.1 + 2.8 * v) * s, 0, 0, TAU);
        c.fill();
      }
    }
    if (pioggia > 0 && m < pioggia) {
      const w = (t * 1.7 + fase) % 1;
      c.globalAlpha = orlo * (1 - w) * 0.6;
      c.strokeStyle = "#e6eef6";
      c.lineWidth = 1 + v;
      c.beginPath();
      c.ellipse(x, y, (4 + 26 * w) * (0.3 + v) * s, (1.2 + 7 * w) * (0.3 + v) * s, 0, 0, TAU);
      c.stroke();
    }
  }
  milleLuccichii(c, f, S, t);
  c.restore();
}

/** Il sole pieno sull'acqua: scaglie fitte, più grandi verso riva, e tante accese insieme. */
function milleLuccichii(c: CanvasRenderingContext2D, f: Fotogramma, S: Specchio, t: number): void {
  const k = clamp((f.meteo.luccichii - 0.8) / 0.2);
  if (!S.mille || k <= 0) return;
  const r = dado(S.seme + 500);
  const s = S.scala ?? 1;
  c.fillStyle = "#fffbe8";
  for (let i = 0; i < S.n * S.mille; i++) {
    const [u, q, fase, g] = [r(), r(), r() * TAU, r()];
    const v = Math.pow(q, 1.15);
    const y = lerp(S.or + 5, S.fondo, v);
    const da = S.da(y);
    const a = S.a(y);
    if (a - da < 20) continue;
    // ognuna ha il suo respiro, lento: si accende, resta, si spegne
    const b = Math.pow(0.5 + 0.5 * Math.sin(t * (0.9 + g * 1.3) + fase), 2.2);
    if (b < 0.06) continue;
    const l = (4.5 + 22 * v) * (0.5 + 0.75 * g) * s * (0.6 + 0.4 * b);
    const x = lerp(da + 12, a - 12, u) + Math.sin(t * 0.7 + fase) * 5;
    c.globalAlpha = k * b * (0.75 + 0.25 * g);
    c.beginPath();
    c.moveTo(x - l, y);
    c.quadraticCurveTo(x, y - l * 0.4, x + l, y);
    c.quadraticCurveTo(x, y + l * 0.4, x - l, y);
    c.fill();
  }
}

/** Banchi di nebbia che scivolano piano: `y` e `h` dicono dove stanno. */
export function nebbia({ c }: Penna, f: Fotogramma, o: { da: number; a: number; y: number; h: number; seme: number; forza?: number }): void {
  const k = f.meteo.nebbia * (o.forza ?? 1);
  if (k <= 0) return;
  const r = dado(o.seme);
  const t = tempoAria(f);
  const largo = o.a - o.da;
  const col = TAVOLOZZE[f.fondale].foschia.colore;
  c.save();
  for (let i = 0; i < 16; i++) {
    const W = largo * (0.1 + r() * 0.16);
    const giro = (((r() + (t * f.meteo.verso * (0.3 + f.meteo.vento) * (4 + r() * 7)) / largo) % 1) + 1) % 1;
    const x = o.da + giro * largo;
    const y = o.y + (r() - 0.5) * o.h + Math.sin(t * 0.3 + i) * 5;
    const al = k * (0.26 + r() * 0.24) * clamp(Math.min(giro, 1 - giro) * 8);
    c.save();
    c.translate(x, y);
    c.scale(W, o.h * (0.3 + r() * 0.35));
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, rgba(col, al));
    g.addColorStop(0.5, rgba(col, al * 0.55));
    g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  c.restore();
}

/** Lo specchio di una striscia di punti: x minimo o massimo a ogni quota. */
export function bordo(pts: readonly P[], verso: 1 | -1): (y: number) => number {
  return (y) => {
    let m = verso > 0 ? Infinity : -Infinity;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      if ((y - y0) * (y - y1) > 0) continue;
      const x = y1 === y0 ? x0 : lerp(x0, x1, (y - y0) / (y1 - y0));
      m = verso > 0 ? Math.min(m, x) : Math.max(m, x);
    }
    return Number.isFinite(m) ? m : pts[y < pts[0][1] ? 0 : pts.length - 1][0];
  };
}
