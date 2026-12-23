// Il cordoncino coi nodi, da vicino (ep05 s05: ai polsi, alle porte, sul palo). (x, y) è dove è legato.
//   "polso": un giro attorno a una zampa larga 150, che la regia mette sotto; "maniglia": con l'anello di
//   ferro della porta; "palo": tre giri attorno a un palo largo 190. `vento` 0…1 muove il capo che pende.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo } from "../motore/inchiostro";
import { type P, TAU, curva } from "../motore/numeri";
import { CO, type Fibra, treccia } from "./corda";

export interface DatiCordoncino {
  x: number;
  y: number;
  scala?: number;
  su: "polso" | "maniglia" | "palo";
  vento?: number;
}
const TINTE: Record<DatiCordoncino["su"], Fibra> = {
  polso: { fibra: "#b0633f", scura: "#713821", chiara: "#e5a077", ink: "#331c14" },
  maniglia: { fibra: "#6f8390", scura: "#43535e", chiara: "#b4c6cf", ink: "#222a30" },
  palo: CO,
};
function cordoncino(pn: Penna, { x, y, scala: s = 1, su, vento = 0.2 }: DatiCordoncino, f: Fotogramma): void {
  const K = TINTE[su];
  const r = 11 * s;
  const filo = (P: readonly P[]) => {
    const Q = curva(P, 14);
    const R = [Q[0]];
    for (const q of Q) if (Math.hypot(q[0] - R[R.length - 1][0], q[1] - R[R.length - 1][1]) > r) R.push(q);
    if (R.length > 2) treccia(pn, R, r, 1, K);
  };
  /** un nodo: due giri incrociati, più grossi del filo */
  const nodino = (px: number, py: number, a = 0) => {
    const q = (u: number, v: number): P => [px + (Math.cos(a) * u - Math.sin(a) * v) * s * 0.82, py + (Math.sin(a) * u + Math.cos(a) * v) * s * 0.82];
    treccia(pn, curva([q(-13, 17), q(-15, 0), q(-9, -17)], 4), r * 0.8, 1, K);
    treccia(pn, curva([q(13, 17), q(15, 0), q(9, -17)], 4), r * 0.8, 1, K);
    treccia(pn, curva([q(-17, -10), q(0, 0), q(17, 10)], 4), r * 0.9, 1, K);
  };
  const t = f.mondo;
  /** il capo che pende coi suoi nodi */
  const pende = (px: number, py: number, l: number, quanti: number) => {
    const d = (u: number) => (Math.sin(t * 1.5 + u * 1.6) * 34 + 16) * vento * u * u * s;
    const p = (u: number): P => [px + d(u) + Math.sin(u * 5) * 5 * s, py + u * l * s];
    filo([0, 0.25, 0.5, 0.75, 1].map(p));
    for (let i = 0; i < quanti; i++) nodino(...(p((i + 0.8) / (quanti + 0.3)) as [number, number]), d(1) * -0.002);
  };
  if (su === "polso") {
    pende(x + 30 * s, y + 24 * s, 96, 1);
    filo([[-80, -20], [-58, 8], [0, 24], [58, 8], [80, -20]].map(([a, b]) => [x + a * s, y + b * s]));
    for (const [a, b, g] of [[-48, 13, 0.4], [-8, 24, 0], [34, 18, -0.3]]) nodino(x + a * s, y + b * s, g);
  } else if (su === "maniglia") {
    // l'anello di ferro, e la sua borchia
    const giro = (R: number) => Array.from({ length: 40 }, (_, i): P => [x + Math.cos((i / 40) * TAU) * R * s, y - 70 * s + Math.sin((i / 40) * TAU) * R * s]);
    const anello = new Forma().poli(giro(76)).poli(giro(54).reverse());
    pezzo(pn, anello, { base: "#5b5a60", ink: "#23212a", luce: [5 * s, -6 * s] });
    pezzo(pn, new Forma().poli(giro(20).map(([a, b]) => [a, b - 66 * s])), { base: "#6d6b70", ink: "#23212a", luce: [5 * s, -6 * s] });
    pende(x + 4 * s, y + 8 * s, 250, 4);
    filo([[-15, 16], [-19, -6], [-8, -30], [9, -28], [17, -4], [12, 18]].map(([a, b]) => [x + a * s, y + b * s]));
    nodino(x, y + 22 * s, 0.2);
  } else {
    pende(x + 46 * s, y + 50 * s, 230, 3);
    for (const d of [-32, 0, 32]) filo([[-98, -16], [-60, 2], [0, 10], [60, 0], [98, -20]].map(([a, b]) => [x + a * s, y + (b + d) * s]));
    for (const [a, b] of [[-52, 4], [-6, 40], [44, 32]]) nodino(x + a * s, y + b * s, 0.1);
  }
}
export const inserto: Inserto<DatiCordoncino> = { id: "cordoncino", disegna: cordoncino };
