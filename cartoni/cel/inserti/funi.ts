// Corde da un punto a un altro: lente fanno pancia, tese stanno dritte e vibrano appena (ep07 s15, s20, s25).
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { type P, clamp, lerp } from "../motore/numeri";
import { CO, type Fibra, treccia } from "./corda";

export interface DatiFuni {
  /** da dove a dove va ogni corda */
  tratti: readonly (readonly [number, number, number, number])[];
  tesa?: number;
  /** il raggio della corda (default 11) */
  grossa?: number;
}
/** Corda da lavoro: più grigia di quella di Toraki, per non confonderle. */
export const LAVORO: Fibra = { fibra: "#a9946e", scura: "#6d5c42", chiara: "#d6c49c", ink: "#352a20" };

/** Dove passa la corda: chi la tiene può metterci le zampe. */
export function puntoFune(q: readonly [number, number, number, number], u: number, tesa = 1, t = 0, n = 0): P {
  const [x0, y0, x1, y1] = q;
  const lunga = Math.hypot(x1 - x0, y1 - y0);
  const k = clamp(tesa);
  const pancia = (1 - k) * lunga * 0.2 * 4 * u * (1 - u);
  const dondola = (1 - k) * Math.sin(t * 1.3 + n) * lunga * 0.012 * Math.sin(Math.PI * u);
  const vibra = k * k * Math.sin(t * 31 + n * 2) * 2.2 * Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.sin(t * 2.1 + n));
  return [lerp(x0, x1, u) + dondola, lerp(y0, y1, u) + pancia + vibra];
}
function funi(pn: Penna, { tratti, tesa = 1, grossa = 11 }: DatiFuni, f: Fotogramma): void {
  tratti.forEach((q, j) => {
    const n = Math.max(3, Math.round(Math.hypot(q[2] - q[0], q[3] - q[1]) / (grossa * 1.2)));
    treccia(pn, Array.from({ length: n + 1 }, (_, i) => puntoFune(q, i / n, tesa, f.mondo, j * 1.7)), grossa, 0.8, j % 3 === 2 ? CO : LAVORO);
  });
}
export const inserto: Inserto<DatiFuni> = { id: "funi", disegna: funi };
