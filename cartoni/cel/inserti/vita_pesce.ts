// Un pesce che salta, lontano, e i cerchi che restano (docs/VITA.md). `u`: secondi dal salto.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { tratto } from "../motore/inchiostro";
import { cerchi } from "../luoghi/soglia/comune/figurina";
import { lontano } from "../vita/tinte";

export interface DatiVitaPesce {
  x: number;
  y: number;
  s: number;
  u: number;
  verso: number;
  forza: number;
}
const SALTO = 0.75;
function disegna({ c }: Penna, { x, y, s, u, verso, forza }: DatiVitaPesce, f: Fotogramma): void {
  const T = lontano(f, 0.14);
  c.save();
  c.globalAlpha *= forza;
  c.translate(x, y);
  c.scale(s * verso, s);
  cerchi(c, -34, 0, u, 0.32, 2);
  cerchi(c, 34, 0, u - SALTO, 0.42, 3);
  if (u > 0 && u < SALTO) {
    const k = u / SALTO;
    const px = (v: number) => -34 + 68 * v;
    const py = (v: number) => 14 - 58 * Math.sin(Math.PI * v);
    c.beginPath();
    c.rect(-200, -200, 400, 201);
    c.clip();
    const P = [-0.13, -0.05, 0.05, 0.13].map((q) => [px(k + q), py(k + q)]);
    tratto(c, P, 12, T("#7d8f9c"), [0.1, 0.5]);
    tratto(c, P.map((q) => [q[0], q[1] + 2]), 5, T("#e4e6df"), [0.1, 0.5]);
    tratto(c, [[P[0][0] - 9 * (1 - k), P[0][1] + 9 - 18 * k], P[0]], 8, T("#6d7f8c"), [1.2, 0]);
  }
  c.restore();
}
export const inserto: Inserto<DatiVitaPesce> = { id: "vita_pesce", disegna };
