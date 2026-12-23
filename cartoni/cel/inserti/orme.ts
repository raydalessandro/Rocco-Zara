// Le orme sulla neve, dall'alto: grandi (Rocco) e piccole (Zara). Va su `valico_alto`, piano "dietro".
// `entrano` ed `escono` 0…1: quanta strada è già segnata; `zara` false finché passa solo Rocco.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { type P, clamp, curva, lerp } from "../motore/numeri";
import { tono } from "../luoghi/soglia/comune/tavolozza";
import { ARRIVO, USCITA } from "../luoghi/valico_alto/index";

export interface DatiOrme {
  entrano: number;
  escono: number;
  zara?: boolean;
}
function passi(c: CanvasRenderingContext2D, t: (s: string) => string, strada: readonly P[], quanto: number, passo: number, largo: number, g: number, scarto: number): void {
  const Q = curva([...strada], 24);
  const L = [0];
  for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
  const tot = L[L.length - 1];
  const n = Math.floor(tot / passo);
  for (let j = 0, i = 1; j < n; j++) {
    const s = (j + 0.5) * passo;
    while (L[i] < s) i++;
    const u = (s - L[i - 1]) / (L[i] - L[i - 1]);
    const a = Math.atan2(Q[i][1] - Q[i - 1][1], Q[i][0] - Q[i - 1][0]);
    const forza = clamp(quanto * n - j);
    if (forza <= 0) break;
    const d = (j % 2 ? 1 : -1) * largo + scarto;
    const [x, y] = [lerp(Q[i - 1][0], Q[i][0], u) - Math.sin(a) * d, lerp(Q[i - 1][1], Q[i][1], u) + Math.cos(a) * d];
    c.save();
    c.globalAlpha = forza;
    c.translate(x, y);
    c.rotate(a);
    for (const [k, dx, col] of [[1.16, 4, "#ffffff"], [1, 0, "#8898b4"], [0.72, 3, "#a3b1c8"]] as const) {
      c.fillStyle = t(col);
      c.beginPath();
      c.ellipse(dx, dx, g * k, g * 0.84 * k, 0, 0, 7);
      c.fill();
      for (const q of [-0.62, 0, 0.62]) {
        c.beginPath();
        c.ellipse(dx + g * Math.cos(q) * 1.02, dx + g * Math.sin(q) * 1.02, g * 0.3 * k, g * 0.24 * k, q, 0, 7);
        c.fill();
      }
    }
    c.restore();
  }
}
function orme({ c }: Penna, { entrano, escono, zara = true }: DatiOrme, f: Fotogramma): void {
  const t = tono(f.fondale);
  for (const [s, q] of [[ARRIVO, entrano], [USCITA, escono]] as const) {
    passi(c, t, s, q, 84, 42, 27, 0);
    if (zara) passi(c, t, s, q, 50, 17, 11, 126);
  }
}
export const inserto: Inserto<DatiOrme> = { id: "orme", disegna: orme };
