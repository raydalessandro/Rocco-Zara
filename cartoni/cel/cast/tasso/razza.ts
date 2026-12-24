// cartoni/cel/cast/tasso/razza.ts — come è fatto un tasso. Lo usano il tasso impeccabile e il capocava,
// che ha la stessa stoffa e tutta la calce che a lui manca.
import { tratto } from "../../motore/inchiostro";
import { TAU, clamp, curva, lerp, mix } from "../../motore/numeri";
import { Cranio } from "../lince/cranio";
import { type Razza, baffi, orecchioTondo, peli } from "../orso/corpo";
import { type Striscia, ciuffo, strisce, zona } from "../../attrezzi/corpo/pelle";

const INK = "#201a17";
export const TESTA_TASSO = new Cranio([
  [0, -4, -8, 49],
  [-25, 13, -2, 37],
  [25, 13, -2, 37],
  [0, 8, 32, 31],
  [0, 14, 56, 23],
  [-8, 18, 68, 15],
  [8, 18, 68, 15],
]);
/** Le due bande nere: dal naso, per l'occhio, all'orecchio. */
const banda = (d: number, larga: number): Striscia => [[[d * 11, 4], [d * 20, 9], [d * 33, 17], [d * 50, 29], [d * 74, 38], [d * 104, 38], [d * 136, 28]], larga, [0.45, 0.5]];

export function razzaTasso(K: { pelo: string; schiena: string; nero: string; bianco: string; impeccabile: boolean; unghie: string; calce?: string }): Razza {
  const spettina = K.impeccabile ? 0.55 : 1.25;
  return {
    pelo: K.pelo,
    zampe: K.nero,
    ink: INK,
    quattro: [[0, -64, -88, 34], [0, -70, -62, 44], [0, -72, -20, 48], [0, -72, 26, 47], [0, -76, 62, 43], [0, -84, 92, 33], [0, -92, 108, 29]],
    ritta: [[0, -40, -26, 42], [0, -56, -20, 51], [0, -86, -10, 52], [0, -118, -4, 49], [0, -146, 0, 43], [0, -168, 8, 34], [0, -182, 14, 30]],
    dietro: { attacco: [[24, 10, 2], [28, 12, 8]], piede: [[29, -10, -70], [36, -11, 26]], ossa: [36, 36], r: [29, 20, 14, 14] },
    davanti: { attacco: [[28, 12, 4], [32, 10, 4]], piede: [[29, -10, 66], [24, -10, 60]], ossa: [44, 44], r: [24, 17.5, 14, 13.5] },
    riposo: [17, -96, 58],
    falcata: 62,
    alza: 15,
    unghie: [K.unghie, 11],
    coda: (_b, va) => [[0, 2, -26, 17], [0, 8, -48, 15 + va], [0, 18, -66, 7]],
    dipingiCoda: (c, T, b) => zona(b.V, T, 0.6, 1, () => 0, () => TAU, 6, 10).colora(c, mix(K.pelo, K.bianco, 0.6), 1),
    sagoma(F, { V, CORPO }) {
      for (const [u, a, l] of [[0.14, 1, 12], [0.14, -1, 12], [0.32, 1.5, 11], [0.36, -1.5, 11], [0.54, 1.35, 10], [0.56, -1.4, 10], [0.74, 1.6, 9], [0.72, -1.6, 9]])
        F.poli(ciuffo(V.pro, CORPO.pelle(u, a, 0.94), CORPO.fuori(u, a), CORPO.lungo(u).map((v) => -v), 12, l * spettina));
    },
    dipingi(c, b) {
      const { V, CORPO, w } = b;
      // il dorso più scuro, il ventre nero
      zona(V, CORPO, 0, 0.94, () => -1.0, () => 1.0, 26, 8).colora(c, K.schiena);
      const largo = (u: number) => Math.PI - 1.0 * Math.sin(Math.PI * clamp(lerp(0.12, 0.86, u)));
      zona(V, CORPO, 0.1, 1, largo, (u) => TAU - largo(u), 26, 10).colora(c, K.nero);
      peli(c, b, [[0.84, 0.8, 0.09], [0.8, -0.85, 0.09], [0.68, 1.3, 0.1], [0.66, -1.3, 0.1], [0.58, 0.55, 0.1], [0.56, -0.6, 0.1], [0.46, 1.4, 0.1], [0.44, -1.35, 0.1], [0.36, 0.7, 0.1], [0.34, -0.75, 0.1], [0.24, 1.2, 0.09], [0.22, -1.25, 0.09]], mix(K.pelo, K.bianco, 0.42), 1);
      if (K.impeccabile) {
        // la scriminatura: dritta, dal collo alla groppa
        strisce(V, CORPO, [[[[0.02, 0], [0.5, 0], [0.99, 0]], 5, [0.9, 0.9]]]).colora(c, mix(K.pelo, K.bianco, 0.62));
        for (let i = 0; i < 13; i++) for (const d of [-1, 1]) if (V.verso(CORPO.fuori(0.08 + i * 0.07, d * 0.2)) > 0.1) tratto(c, [[0.08 + i * 0.07, d * 0.07], [0.065 + i * 0.07, d * 0.24], [0.04 + i * 0.07, d * 0.42]].map(([u, a]) => V.pro(CORPO.pelle(u, a, 1.01))), w * 0.7, "rgba(32,28,25,.5)", [0.5, 0]);
      } else if (K.calce) for (const [u, a, r] of [[0.3, 1.2, 8], [0.36, -1.1, 6], [0.62, 0.9, 7], [0.7, -1.25, 5], [0.5, 1.5, 4], [0.22, -0.7, 5]]) {
        if (V.verso(CORPO.fuori(u, a)) < 0.15) continue;
        const q = V.pro(CORPO.pelle(u, a));
        c.fillStyle = K.calce;
        c.beginPath();
        c.ellipse(q[0], q[1], r * V.s, r * 0.7 * V.s, 0.4, 0, TAU);
        c.fill();
      }
    },
    dipingiZampa(c, b, _i, g, p) {
      if (!K.calce) return;
      // la calce fino al polso, a gocce
      const q = b.V.pro([0, 1, 2].map((j) => lerp(g[j], p[j], 1.1)));
      c.fillStyle = K.calce;
      c.beginPath();
      c.ellipse(q[0], q[1], 24 * b.s, 19 * b.s, 0, 0, TAU);
      c.fill();
    },
    testa: {
      cranio: TESTA_TASSO,
      larghe: 3,
      scala: 0.92,
      su: [[0, -14, 24], [0, -32, 16]],
      orecchio: (b, d, giu) => orecchioTondo(b, d, giu, [40, -32, -20, 12.5], K.nero, K.bianco, true),
      sagoma(F, { pro }) {
        for (const d of [-1, 1]) for (const [a, y, l] of [[56, 20, 11], [50, 36, 10]]) F.poli(ciuffo(pro, [d * a * 0.92, y, -4], [d, 0.15, 0], [-d * 0.15, 0.85, 0], 10, l * spettina));
        if (!K.impeccabile) F.poli(ciuffo(pro, [2, -50, -4], [0, -1, 0], [0.4, -0.1, -0.6], 8, 13));
      },
      dipingi(c, b) {
        const { H, vede } = b;
        // la nuca del colore del corpo, la faccia bianca, le due bande nere
        const T = TESTA_TASSO;
        c.fillStyle = K.bianco;
        c.beginPath();
        curva([[-34, -46, 14], [0, -54, 10], [34, -46, 14], [58, -10, 4], [60, 24, 4], [34, 50, 14], [0, 46, 40], [-34, 50, 14], [-60, 24, 4], [-58, -10, 4]].map((p) => H.pro(p)), 6, true).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
        if (vede([0, 0, 1]) > -0.1) c.fill();
        else {
          for (const d of [-1, 1]) T.righe(H, [[[[d * 60, 4], [d * 92, 4], [d * 122, 0]], 34, [0.8, 0.2]]]).colora(c, K.bianco);
        }
        T.sotto(H, [[0, -8], [40, 0], [70, 10], [96, 6], [112, -6]], 84).colora(c, K.bianco);
        T.righe(H, [banda(-1, 27), banda(1, 27)]).colora(c, K.nero);
        // le guance finiscono scure, sotto
        T.sotto(H, [[0, -62], [40, -56], [80, -44], [104, -40]], 70).colora(c, K.nero);
        if (K.impeccabile) T.righe(H, [[[[0, 34], [0, 56], [0, 80]], 2.4, [0.6, 0.6]]]).colora(c, "rgba(60,54,50,.6)");
      },
      bocca: { y: 30, z: 81, l: 20 },
      naso: { y: 9, z: 85, r: 8.5, col: "#241f1d" },
      occhio: { x: 23, y: -10, z: 37, r: 10.5, a: 0.62, iride: "#8d6a3e", iride2: "#33241a", pup: 0.5, calma: K.impeccabile ? 0.12 : 0.24, pelle: K.nero, irr: 0.86 },
      sopra(b) {
        for (const d of [-1, 1]) baffi(b, d, 13, 74, [[18, 12, 0.8], [22, 24, 1]], 44, "rgba(250,246,236,.85)");
      },
    },
  };
}
