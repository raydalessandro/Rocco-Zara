// Il lago bucato: la corona d'acqua, gli schizzi, i cerchi che si allargano piano. `u`: secondi dal tuffo.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, tratto } from "../motore/inchiostro";
import { type P, TAU, clamp, curva, dado, lerp, rampa } from "../motore/numeri";

export interface DatiTuffo {
  x: number;
  y: number;
  u: number;
  scala?: number;
}

/** Un anello sull'acqua: più spesso davanti, si assottiglia e svanisce. */
function anello(c: CanvasRenderingContext2D, x: number, y: number, r: number, w: number, col: string): void {
  const f = new Path2D();
  f.ellipse(x, y, r, r * 0.24, 0, 0, TAU);
  f.ellipse(x, y - w * 0.35, Math.max(0.1, r - w * 1.5), Math.max(0.1, r * 0.24 - w * 0.5), 0, 0, TAU, true);
  c.fillStyle = col;
  c.fill(f);
}

function tuffo(pn: Penna, { x, y, u, scala: k = 1 }: DatiTuffo): void {
  const { c } = pn;
  if (u < 0 || u > 6) return;
  for (let i = 0; i < 4; i++) {
    const q = u - i * 0.34;
    if (q <= 0) continue;
    const r = (26 + 150 * (1 - Math.exp(-q * 0.7)) + q * 16) * k;
    const al = clamp(1 - q / 4.2) * (1 - i * 0.14);
    anello(c, x, y + 3 * k, r + 3 * k, 7 * k * al, `rgba(36,84,122,${0.45 * al})`);
    anello(c, x, y, r, 6 * k * al + 0.5, `rgba(244,250,250,${0.9 * al})`);
  }
  // il buco, che si richiude
  const b = rampa(u, 0, 0.08) * (1 - rampa(u, 0.25, 0.6));
  if (b > 0) {
    c.fillStyle = `rgba(28,70,104,${0.8 * b})`;
    c.beginPath();
    c.ellipse(x, y, 30 * k * b, 8 * k * b, 0, 0, TAU);
    c.fill();
  }
  // la corona: sei lingue d'acqua che salgono e ricadono
  const v = clamp(u / 0.62);
  if (v < 1) {
    const alta = Math.sin(Math.pow(v, 0.7) * Math.PI);
    const r = dado(17);
    const F = new Forma();
    for (let i = 0; i < 7; i++) {
      const a = lerp(-1, 1, i / 6);
      const h = (58 + r() * 46) * (1.15 - Math.abs(a) * 0.5) * alta * k;
      const bx = x + a * (22 + 26 * v) * k;
      const px = bx + a * 34 * v * k;
      F.poli(curva([[bx - 9 * k, y + 3 * k], [lerp(bx, px, 0.6) - 5 * k, y - h * 0.6], [px, y - h], [lerp(bx, px, 0.6) + 5 * k, y - h * 0.55], [bx + 9 * k, y + 3 * k]] as P[], 5, true));
    }
    c.save();
    c.strokeStyle = "rgba(52,104,140,.9)";
    c.lineWidth = pn.w * 1.3;
    c.lineJoin = "round";
    c.stroke(F.p);
    c.fillStyle = "#e9f5f6";
    c.fill(F.p);
    c.restore();
  }
  // le gocce
  const r = dado(29);
  for (let i = 0; i < 20; i++) {
    const a = -Math.PI * (0.16 + r() * 0.68);
    const f = (190 + r() * 250) * k;
    const d = 2.6 + r() * 3.4;
    const gx = x + Math.cos(a) * f * u * 0.75;
    const vy = Math.sin(a) * f + 1000 * k * u;
    const gy = y + Math.sin(a) * f * u + 500 * k * u * u;
    if (gy > y + 4) continue;
    const l = clamp(Math.abs(vy) / 260, 0.6, 2.4) * d * k;
    tratto(c, [[gx, gy - l], [gx, gy], [gx, gy + l]], d * 2 * k + pn.w * 1.2, "rgba(52,104,140,.8)", [0.3, 0.9]);
    tratto(c, [[gx, gy - l], [gx, gy], [gx, gy + l]], d * 2 * k, "#f2fafa", [0.3, 0.9]);
  }
}

export const inserto: Inserto<DatiTuffo> = { id: "tuffo", disegna: tuffo };
