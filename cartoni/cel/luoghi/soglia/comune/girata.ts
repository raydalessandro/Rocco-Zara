// cartoni/cel/luoghi/soglia/comune/girata.ts — un piccolo foglio che si sposta, si gira e si ingrandisce: i
// punti si dicono dritti e qui diventano punti del mondo. Così l'ombra a inchiostro cade sempre dallo stesso lato.

import { type P, TAU } from "../../../motore/numeri";

export interface Foglio {
  s: number;
  /** un punto */
  q(x: number, y: number): P;
  /** una fila di punti */
  Q(P: readonly (readonly number[])[]): P[];
  /** dei cerchi [x, y, r] */
  B(P: readonly (readonly number[])[]): P[];
  /** il contorno di un'ellisse */
  tondo(x: number, y: number, a: number, b?: number, n?: number, an?: number): P[];
}
export function foglio(x: number, y: number, s = 1, gira = 0): Foglio {
  const [ca, sa] = [Math.cos(gira) * s, Math.sin(gira) * s];
  const q = (a: number, b: number): P => [x + a * ca - b * sa, y + a * sa + b * ca];
  return {
    s,
    q,
    Q: (P) => P.map((p) => q(p[0], p[1])),
    B: (P) => P.map((p) => [...q(p[0], p[1]), p[2] * s]),
    tondo: (cx, cy, a, b = a, n = 28, an = 0) => Array.from({ length: n }, (_, i) => {
      const [u, v] = [Math.cos((i / n) * TAU) * a, Math.sin((i / n) * TAU) * b];
      return q(cx + u * Math.cos(an) - v * Math.sin(an), cy + u * Math.sin(an) + v * Math.cos(an));
    }),
  };
}
