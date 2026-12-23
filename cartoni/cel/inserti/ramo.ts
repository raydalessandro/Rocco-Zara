// Il ramo secco sotto la zampa di Rocco. `u`: secondi dal CRACK (negativi = ancora intero).
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, clamp, curva, lerp, scatto } from "../motore/numeri";

/** `x`, `y`: dove si spezza (senza, è il punto di s12). */
export interface DatiRamo {
  u: number;
  x?: number;
  y?: number;
}

function ramo(pn: Penna, { u, x: cx = 1835, y: cy = 1258 }: DatiRamo): void {
  const { c } = pn;
  c.translate(cx - 1835, cy - 1258);
  const rot = u > 0;
  const y = 1258;
  const pezzoR = (P: readonly P[], W: P) => {
    const F = new Forma();
    const Q = curva(P, 6);
    F.catena(
      Q.map((q, i) => [
        q[0],
        q[1],
        lerp(W[0], W[1], i / (Q.length - 1)) +
          (rot || W[0] < 7 ? 0 : 4 * Math.sin((i / (Q.length - 1)) * Math.PI)) +
          Math.sin(i * 2.1) * 1.2,
      ]),
    );
    pezzo(pn, F, {
      base: "#9b7a58",
      w: 2.6,
      ink: "#3a2822",
      luce: [4, -6],
      deco: (c) => {
        for (let i = 0; i < 5; i++)
          tratto(
            c,
            Q.slice(i * 2, i * 2 + 6).map((q) => [q[0], q[1] + ((i % 3) - 1) * 4]),
            1.6,
            "rgba(70,45,30,.6)",
          );
      },
    });
  };
  const gira = (P: readonly P[], ox: number, oy: number, a: number) =>
    P.map(([x, y]) => {
      const dx = x - ox,
        dy = y - oy;
      return [ox + dx * Math.cos(a) - dy * Math.sin(a), oy + dx * Math.sin(a) + dy * Math.cos(a)];
    });
  const s = rot ? scatto(u, 0, 0.7) : 0,
    al = rot ? Math.max(0, Math.sin(clamp(u / 0.42) * Math.PI)) * 46 : 0;
  let A = [
      [1610, y + 6],
      [1690, y - 4],
      [1770, y + 3],
      [1832, y - 2],
    ],
    B = [
      [1836, y - 2],
      [1900, y + 5],
      [1970, y - 3],
      [2040, y + 4],
    ],
    T = [
      [1690, y - 4],
      [1672, y - 34],
      [1650, y - 48],
    ];
  if (rot) {
    const a = -0.2 * s;
    A = gira(A, 1630, y, a * 0.9).map((p) => [p[0] - 84 * s, p[1] - al]);
    T = gira(T, 1630, y, a * 0.9).map((p) => [p[0] - 84 * s, p[1] - al]);
    B = gira(B, 2020, y, 0.14 * s).map((p) => [p[0] + 78 * s, p[1] - al * 0.6]);
  }
  pezzoR(T, [6, 2.5]);
  if (rot) {
    pezzoR(A, [9, 13]);
    pezzoR(B, [13, 8]);
  } else pezzoR(A.concat(B.slice(1)), [9, 10]);
  if (rot)
    for (const [P, d] of [
      [A[A.length - 1], 1],
      [B[0], -1],
    ] as [number[], number][])
      for (let i = 0; i < 4; i++)
        tratto(
          c,
          [
            [P[0], P[1] - 9 + i * 6],
            [P[0] + d * (8 + (i % 2) * 8), P[1] - 12 + i * 7],
            [P[0] + d * (16 + (i % 2) * 12), P[1] - 13 + i * 7],
          ],
          7,
          "#e8cf9f",
          [1, 0],
        );
}

export const inserto: Inserto<DatiRamo> = { id: "ramo", disegna: ramo };
