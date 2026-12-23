// Il fascio d'erba che Rocco posa accanto alla zampa di Zolla (ep10 s05): steso di lato, legato in mezzo con un filo
// d'erba. (x, y) è il suo mezzo, a terra; alla scala 1 è largo 220. Le punte stanno a destra.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, curva, dado, lerp, mix } from "../motore/numeri";
import { ombretta } from "../luoghi/soglia/comune/figurina";
import { foglio } from "../luoghi/soglia/comune/girata";

export interface DatiFascioErba {
  x: number;
  y: number;
  scala?: number;
  gira?: number;
}
const K = { ink: "#2c3018", fondo: "#5c7034", fili: ["#6f8a3e", "#8fa84e", "#adbb62", "#c9c07a"], lega: "#cdb566" };

function fascioErba(pn: Penna, { x, y, scala: s = 1, gira = 0 }: DatiFascioErba): void {
  const { c } = pn;
  const r = dado(1301);
  ombretta(c, x - pn.luce.lato * 8 * s, y + 1 * s, 118 * s, 13 * s, 0.6);
  const g = foglio(x, y - 21 * s, s, gira);
  // i fili sciolti, che escono dalla sagoma: prima quelli dietro
  const filo = (a: number, w: number, col: string) => {
    const [su, l] = [(a - 0.5) * 2, 78 + r() * 40];
    const P: P[] = [[4, su * 12], [l * 0.5, su * 17 - 3], [l * 0.8, su * 24 - 2], [l, su * 34 + 3 + r() * 14]];
    tratto(c, g.Q(P), w * s + pn.w * 1.5, K.ink, [1, 0]);
    tratto(c, g.Q(P), w * s, col, [1, 0]);
  };
  for (let i = 0; i < 11; i++) filo((i + r() * 0.6) / 11, 7, K.fili[i % 3]);
  // il corpo del fascio: stretto dove è legato
  const F = new Forma().poli(curva(g.Q([[-98, -15], [-52, -16], [-4, -12], [30, -17], [52, -17], [60, 1], [50, 18], [30, 17], [-4, 13], [-54, 17], [-100, 16], [-104, 0]]), 5, true));
  pezzo(pn, F, { base: K.fondo, ink: K.ink, luce: [4 * s, -6 * s], deco: (k) => {
    for (let i = 0; i < 46; i++) {
      const v = (i / 45 - 0.5) * 2;
      const o = (r() - 0.5) * 4;
      tratto(k, g.Q([[-106, v * 15 + o], [-50, v * 15 + o], [-4, v * 11], [40, v * 18 + o], [98, v * 24 + o * 1.5]]), (2.4 + r() * 2.6) * s, mix(K.fili[Math.floor(r() * 4)], "#4c5e2a", lerp(0, 0.45, r()) * (v > 0 ? 1 : 0.4)), [0.8, 0.2]);
    }
    // i gambi tagliati, più chiari
    for (let i = 0; i < 9; i++) tratto(k, g.Q([[-104, (i - 4) * 3.6], [-92, (i - 4) * 3.5]]), 3 * s, "#dcd3a0", [1, 0.4]);
  } });
  // e quelli davanti: le punte si aprono e pesano verso terra
  for (let i = 0; i < 15; i++) filo((i + r()) / 15, 6.5, K.fili[Math.floor(r() * 4)]);
  // legato in mezzo: due giri e il capo che avanza
  for (const u of [-8, 2]) {
    tratto(c, g.Q([[u + 1, -16], [u - 3, 0], [u + 1, 17]]), 7 * s + pn.w * 1.6, K.ink, [0.9, 0.9]);
    tratto(c, g.Q([[u + 1, -15], [u - 3, 0], [u + 1, 16]]), 7 * s, K.lega, [0.9, 0.9]);
  }
  tratto(c, g.Q([[0, -12], [10, -30], [26, -33]]), 5 * s + pn.w * 1.4, K.ink, [1, 0.1]);
  tratto(c, g.Q([[0, -12], [10, -30], [25, -33]]), 5 * s, K.lega, [1, 0.1]);
}
export const inserto: Inserto<DatiFascioErba> = { id: "fascio_erba", disegna: fascioErba };
