// La neve che si alza a un urto o a una frenata, e ricade (ep12, `valico`). (x, y) è il punto a terra, `u` i secondi
// dall'urto, `grande` 1 per Rocco che frena. `verso` -1 o 1: da che parte vola; 0 tutt'attorno. Dura tre secondi.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { TAU, clamp, dado, lerp } from "../motore/numeri";
import { tono } from "../luoghi/soglia/comune/tavolozza";

export interface DatiSbuffo {
  x: number;
  y: number;
  u: number;
  grande?: number;
  verso?: -1 | 0 | 1;
}
function sbuffo({ c }: Penna, { x, y, u, grande: G = 1, verso = 0 }: DatiSbuffo, f: Fotogramma): void {
  if (u <= 0 || u > 3.2) return;
  const t = tono(f.fondale);
  const r = dado(1231);
  c.save();
  // la nuvola: fiocchi larghi e morbidi che si aprono e si fermano presto
  for (let i = 0; i < 26; i++) {
    const [a, forte, tardi, tinta] = [r(), r(), r() * 0.12, r()];
    const q = u - tardi;
    if (q <= 0) continue;
    const d = verso ? verso * lerp(0.15, 1, a) : a * 2 - 1;
    const via = 1 - Math.exp(-q * 2.6);
    const px = x + d * 250 * G * via * (0.6 + 0.5 * forte);
    const su = (60 + 150 * forte) * G * via * (1 - 0.45 * Math.abs(d)) - 34 * q * q * G;
    const R = (24 + 46 * via) * G * (0.6 + 0.6 * tinta);
    const k = clamp(q * 9) * Math.pow(clamp(1 - q / 2.7), 1.5) * 0.85;
    if (k <= 0) continue;
    const py = y - Math.max(-6, su) - R * 0.25;
    const g = c.createRadialGradient(px, py - R * 0.2, R * 0.1, px, py, R);
    const col = tinta < 0.5 ? [186, 201, 224] : [246, 249, 253];
    g.addColorStop(0, `rgba(${col},${k})`);
    g.addColorStop(0.62, `rgba(${col},${k * 0.62})`);
    g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g;
    c.beginPath();
    c.arc(px, py, R, 0, TAU);
    c.fill();
  }
  // i grumi, che fanno il loro arco e ricadono
  for (let i = 0; i < 34; i++) {
    const [a, forte, m] = [r(), r(), r()];
    const d = verso ? verso * lerp(0.05, 1, a) : a * 2 - 1;
    const [vx, vy] = [d * (190 + 260 * forte) * Math.sqrt(G), (260 + 330 * forte) * Math.sqrt(G) * (1 - 0.35 * Math.abs(d))];
    const alto = vy * u - 480 * u * u;
    if (alto < 0) continue;
    c.globalAlpha = clamp(u * 12);
    // ogni grumo ha il suo lato in ombra, o sulla neve non si vedrebbe
    const R = (5 + m * 9) * Math.sqrt(G);
    for (const [col, k, giu] of [["#b9c6db", 0.9, 0.3], ["#fbfcfe", 0.95, 0]] as const) {
      c.fillStyle = t(col);
      c.beginPath();
      c.arc(x + vx * u, y - alto + giu * R, R * k, 0, TAU);
      c.fill();
    }
  }
  c.restore();
}
export const inserto: Inserto<DatiSbuffo> = { id: "sbuffo", disegna: sbuffo };
