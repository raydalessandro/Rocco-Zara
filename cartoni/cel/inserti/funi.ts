// Corde da un punto a un altro: lente fanno pancia, tese stanno dritte e vibrano appena (ep07 s15, s20, s25).
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { type P, clamp, curva, lerp } from "../motore/numeri";
import { CO, type Fibra, treccia } from "./corda";

export interface DatiFuni {
  /** da dove a dove va ogni corda */
  tratti?: readonly (readonly [number, number, number, number])[];
  /** corde che passano per più punti (una cinghia attorno a un corpo): ognuna è una treccia sola, senza giunture */
  curve?: readonly (readonly P[])[];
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
/** La curva morbida per quei punti, un passo ogni `l` px: i trefoli vengono tutti uguali. */
function passi(Q: readonly P[], l: number): P[] {
  const C = Q.length > 2 ? curva(Q, 12) : Q;
  const S = [0];
  for (let i = 1; i < C.length; i++) S.push(S[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  const n = Math.max(3, Math.round(S[S.length - 1] / l));
  let k = 1;
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = (S[S.length - 1] * i) / n;
    while (k < C.length - 1 && S[k] < s) k++;
    const u = clamp((s - S[k - 1]) / (S[k] - S[k - 1] || 1));
    return [lerp(C[k - 1][0], C[k][0], u), lerp(C[k - 1][1], C[k][1], u)];
  });
}
function funi(pn: Penna, { tratti = [], curve = [], tesa = 1, grossa = 11 }: DatiFuni, f: Fotogramma): void {
  tratti.forEach((q, j) => {
    const n = Math.max(3, Math.round(Math.hypot(q[2] - q[0], q[3] - q[1]) / (grossa * 1.2)));
    treccia(pn, Array.from({ length: n + 1 }, (_, i) => puntoFune(q, i / n, tesa, f.mondo, j * 1.7)), grossa, 0.8, j % 3 === 2 ? CO : LAVORO);
  });
  for (const Q of curve) if (Q.length > 1) treccia(pn, passi(Q, grossa * 1.2), grossa, 0.8, LAVORO);
}
export const inserto: Inserto<DatiFuni> = { id: "funi", disegna: funi };
