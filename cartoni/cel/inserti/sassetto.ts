// Il sassolino piatto che salta sull'acqua e poi affonda (ep05 s25). Parte da (x0, y0) a `u` = 0, tocca nei
// `punti` (i SALTI di `conca_ferma`), e all'ultimo va giù. `u` è in secondi: i cerchi continuano da soli.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, TAU, clamp, dado, lerp } from "../motore/numeri";
import { cerchi } from "../luoghi/soglia/comune/figurina";

export interface DatiSassetto {
  x0: number;
  y0: number;
  punti: readonly P[];
  u: number;
  s?: number;
}
/** Quanto dura ogni volo: il primo è il più lungo. */
const volo = (i: number) => 0.62 * Math.pow(0.8, i);
/** Il secondo in cui il sasso tocca l'acqua per la volta `i` (0 la prima): per il suono. */
export const tocca = (i: number): number => Array.from({ length: i + 1 }, (_, j) => volo(j)).reduce((a, b) => a + b, 0);

function sassetto(pn: Penna, { x0, y0, punti, u, s = 1 }: DatiSassetto): void {
  const { c } = pn;
  punti.forEach((p, i) => {
    const t = u - tocca(i);
    if (t <= 0) return;
    cerchi(c, p[0], p[1], t, (i === punti.length - 1 ? 1.15 : 0.85) * s, i === punti.length - 1 ? 4 : 3);
    // gli schizzi, piccoli
    const r = dado(610 + i);
    if (t < 0.5) for (let j = 0; j < 9; j++) {
      const [a, v] = [-Math.PI * (0.2 + 0.6 * r()), (130 + r() * 170) * s];
      const [x, y] = [p[0] + Math.cos(a) * v * t, p[1] + Math.sin(a) * v * t + 520 * t * t];
      if (y < p[1] + 3) tratto(c, [[x, y - 5 * s], [x, y + 5 * s]], 5 * s, "rgba(255,250,234,.9)", [0.6, 1]);
    }
  });
  if (u < 0 || u >= tocca(punti.length - 1)) return;
  let i = 0;
  while (u >= tocca(i)) i++;
  const prima = i ? punti[i - 1] : [x0, y0];
  const k = clamp(1 - (tocca(i) - u) / volo(i));
  const alto = (i ? 70 * Math.pow(0.7, i - 1) : 46) * s;
  const x = lerp(prima[0], punti[i][0], k);
  const y = lerp(prima[1], punti[i][1], k) - alto * 4 * k * (1 - k);
  const gira = -0.18 + Math.sin(u * 22) * 0.1;
  const P = Array.from({ length: 18 }, (_, j): P => {
    const a = (j / 18) * TAU;
    const [px, py] = [Math.cos(a) * 24 * s, Math.sin(a) * 9 * s];
    return [x + px * Math.cos(gira) - py * Math.sin(gira), y + px * Math.sin(gira) + py * Math.cos(gira)];
  });
  pezzo(pn, new Forma().poli(P), { base: "#8f8c88", ink: "#35302e", luce: [3, -4], w: pn.w * 0.8 });
}
export const inserto: Inserto<DatiSassetto> = { id: "sassetto", disegna: sassetto };
