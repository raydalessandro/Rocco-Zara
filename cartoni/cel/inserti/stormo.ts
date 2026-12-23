// Lo stormo che si alza dal canneto. `u`: secondi da quando parte.
import type { Inserto, Penna } from "../motore/contratti";
import { tratto } from "../motore/inchiostro";
import { TAU, curva, dado } from "../motore/numeri";

export interface DatiStormo {
  u: number;
  /** da dove partono (il mezzo del canneto), quanto è largo, quanti sono; senza, è quello di s12 */
  x?: number;
  y?: number;
  largo?: number;
  quanti?: number;
  seme?: number;
  scala?: number;
}

function stormo(pn: Penna, { u, x: cx = 570, y: cy = 1010, largo = 620, quanti = 54, seme = 63, scala = 1 }: DatiStormo): void {
  const { c } = pn;
  if (u < 0 || u > 7) return;
  const r = dado(seme);
  for (let i = 0; i < quanti; i++) {
    const d = r() * 0.9,
      q = u - d * 0.7,
      x0 = cx - largo / 2 + r() * largo,
      vx = 70 + r() * 230,
      vy = 190 + r() * 210,
      f = r() * TAU,
      k = (0.62 + r() * 0.8) * scala;
    if (q < 0) continue;
    const x = x0 + vx * q + Math.sin(q * 1.6 + f) * 34,
      y = cy - vy * q + 16 * q * q + Math.sin(q * 2.3 + f) * 14;
    const al = Math.sin(q * 17 + f),
      s = 17 * k;
    const w = (d: number) => {
      const P = curva(
        [
          [x, y],
          [x + d * s * 0.9, y - al * s * 0.75 - s * 0.2],
          [x + d * s * 2.1, y - al * s * 1.25 + s * 0.35],
        ],
        6,
      );
      tratto(c, P, s * 0.52, "#4b5563", [1, 0]);
    };
    w(-1);
    tratto(
      c,
      [
        [x - s * 0.9, y + s * 0.22],
        [x, y],
        [x + s * 0.95, y - s * 0.12],
      ],
      s * 0.72,
      "#f3ede0",
      [0.2, 0.3],
    );
    tratto(
      c,
      [
        [x - s * 0.9, y + s * 0.1],
        [x, y - s * 0.14],
        [x + s * 0.95, y - s * 0.2],
      ],
      s * 0.36,
      "#5b6470",
      [0.2, 0.3],
    );
    w(1);
  }
}

export const inserto: Inserto<DatiStormo> = { id: "stormo", disegna: stormo };
