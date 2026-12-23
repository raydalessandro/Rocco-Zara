// Il vento della Soglia: lo stesso soffio muove erba, canne, acqua e pioggia.

import type { Fotogramma } from "../../../motore/contratti";
import { clamp } from "../../../motore/numeri";

/** Il tempo dell'aria a passo di disegno (12 al secondo), come i personaggi. */
export const tempoAria = (f: Fotogramma): number => f.mondo - f.t + f.q;

/** Il soffio in un punto, 0…1: onde larghe che attraversano il prato nel verso del vento. */
export function raffica(x: number, y: number, t: number, verso: number, vento: number): number {
  const v = 1 + vento * 1.6;
  const u = x * verso - y * 0.7;
  return clamp(0.5 + Math.sin(u * 0.0036 - t * 1.15 * v) * 0.34 + Math.sin(u * 0.0083 - t * 1.9 * v + 1.3) * 0.18 + Math.sin(x * 0.021 + t * 2.7 * v) * 0.06 * v);
}

/** Quanto si piega un filo (radianti; positivo = verso destra). */
export function piega(x: number, y: number, t: number, verso: number, vento: number, fase: number): number {
  const s = raffica(x, y, t, verso, vento);
  return verso * vento * (0.22 + 0.95 * s) + Math.sin(t * (2 + vento * 5) + fase) * (0.03 + 0.07 * vento);
}
