// cartoni/cel/inserti/nodino.ts — il nodino vecchio sul bordo della pietra (ep04 p.18, p.19): piccolo, consumato, e
// fatto come i nodi della corda di Toraki (tre giri: due di lato, uno sopra che li chiude). Nessuno dice di chi è.
//
// Sta su `pietra`: (x, y) è il centro del nodo, da mettere sul bordo della tavola.

import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, TAU, curva, dado } from "../motore/numeri";

export interface DatiNodino {
  x: number;
  y: number;
  scala?: number;
  bagnato?: number;
}

const CO = { fibra: "#a39a84", scura: "#6c6455", chiara: "#c6bea6", ink: "#443a30" };

function filo(pn: Penna, P: readonly P[], r: number): void {
  const Q = curva(P, 6);
  pezzo(pn, new Forma().catena(Q.map((q) => [q[0], q[1], r])), {
    base: CO.fibra,
    ink: CO.ink,
    w: pn.w * 0.85,
    luce: [0, -r * 0.6],
    deco: (c) => {
      for (let i = 1; i + 1 < Q.length; i += 2) {
        const [a, b] = [Q[i - 1], Q[i + 1]];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const [dx, dy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
        const p = (u: number, v: number): P => [Q[i][0] + dx * u - dy * v, Q[i][1] + dy * u + dx * v];
        // i trefoli si vedono appena: il tempo li ha lisciati
        tratto(c, [p(-r * 0.7, r), p(0, 0), p(r * 0.7, -r)], r * 0.22, CO.scura, [0.2, 0.2]);
      }
    },
  });
}

function nodino(pn: Penna, { x, y, scala: s = 1, bagnato = 0 }: DatiNodino): void {
  const { c } = pn;
  const q = (a: number, b: number): P => [x + a * s, y + b * s];
  const r = 10 * s;
  // il dente di pietra che lo tiene, e l'ombra
  pezzo(pn, new Forma().poli(curva([q(-46, 40), q(-40, -4), q(-22, -30), q(6, -36), q(30, -24), q(44, 6), q(50, 42), q(4, 56)], 6, true)), {
    base: "#a89c86", ink: "#4a3f36", luce: [9 * s, -11 * s], ombra: "rgb(168,150,150)",
  });
  c.save();
  c.globalCompositeOperation = "multiply";
  c.fillStyle = "rgba(96,80,90,.5)";
  c.beginPath();
  c.ellipse(x - pn.luce.lato * 7 * s, y + 13 * s, 50 * s, 27 * s, 0, 0, TAU);
  c.fill();
  c.restore();
  // i capi, sfilacciati
  const sfila = (P0: P, vx: number, vy: number) => {
    for (const v of [-6, -1, 5]) tratto(c, [P0, [P0[0] + vx * 12 * s, P0[1] + (vy * 12 + v * 0.6) * s], [P0[0] + vx * (27 - Math.abs(v)) * s, P0[1] + (vy * 20 + v * 1.7) * s]], 4.4 * s, v > 0 ? CO.scura : CO.fibra, [1, 0]);
  };
  sfila(q(-84, 25), -1, 0.4);
  sfila(q(80, -8), 1, 0.9);
  filo(pn, [q(-86, 25), q(-60, 15), q(-34, 9), q(-14, 6)], r);
  filo(pn, [q(14, 1), q(38, -8), q(62, -15), q(82, -8)], r);
  filo(pn, [q(-16, 21), q(-23, 2), q(-14, -20)], r * 0.95);
  filo(pn, [q(17, 20), q(22, 0), q(14, -20)], r * 0.95);
  filo(pn, [q(-13, -22), q(-2, -6), q(4, 9), q(12, 23)], r * 1.08);
  // il lichene ci è cresciuto sopra: sta lì da tanto
  const d = dado(77);
  for (let i = 0; i < 9; i++) {
    c.fillStyle = i % 2 ? "rgba(178,178,116,.85)" : "rgba(204,196,150,.8)";
    c.beginPath();
    c.ellipse(x + (d() * 2 - 1) * 26 * s, y + (d() * 2 - 1) * 20 * s, (2 + d() * 2.6) * s, (1.4 + d() * 1.8) * s, d() * 3, 0, TAU);
    c.fill();
  }
  if (bagnato > 0) tratto(c, [q(-6, -13), q(1, -3), q(5, 7)], 3.4 * s, `rgba(255,252,240,${0.75 * bagnato})`);
}

export const inserto: Inserto<DatiNodino> = { id: "nodino", disegna: nodino };
