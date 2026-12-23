// cartoni/cel/cast/giurato/index.ts — i giurati della Conca: caprioli, coi cordoncini ai polsi.
//
// Uno per `seme`: cambia il mantello, i palchi (corti; qualcuno non li ha), quanti cordoncini porta.
// `polsi` li decide a mano: il giurato giovane di ep08 s10 ne ha i polsi pieni (`giovane: 1, polsi: 7`).
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { tratto } from "../../motore/inchiostro";
import { type Terna, dado, lerp, mix } from "../../motore/numeri";
import { type RazzaZoccoli, falcata, zoccoli } from "../montanaro/corpo";
import type { PosaZoccoli } from "../montanaro/posa";

export interface PosaGiurato extends PosaZoccoli {
  /** quanti cordoncini per polso (dal seme) */
  polsi?: number;
  /** più piccolo, senza palchi: 0 no, 1 sì */
  giovane?: number;
}
const INK = "#35231a";
const CORDE = ["#c9b48a", "#a5553a", "#7d8a5c", "#d8c9a4", "#8a6a42"];

export function razza(posa: PosaGiurato): RazzaZoccoli {
  const seme = posa.seme ?? 1;
  const r = dado(seme * 97 + 3);
  const pelo = mix("#a9764c", "#8f6a4c", r());
  const giovane = posa.giovane ?? 0;
  const palchi = giovane ? 0 : seme % 3 === 0 ? 0 : 0.8 + r() * 0.4;
  const n = posa.polsi ?? 1 + Math.floor(r() * 3);
  const palco = (pn: Penna, H: Terna, w: number, d: number) => {
    if (!palchi) return;
    const k = palchi;
    const rami = [[[d * 11, -25, -2], [d * 14, -44 * k, 0], [d * 18, -66 * k, -6], [d * 19, -84 * k, -2]], [[d * 15, -50 * k, 0], [d * 18, -60 * k, 12], [d * 17, -70 * k, 18]], [[d * 18, -66 * k, -6], [d * 23, -76 * k, -16], [d * 25, -82 * k, -20]]].map((q) => q.map((p) => H.pro(p)));
    for (const [e, col] of [[w * 1.8, INK], [0, "#8d7455"]] as const) rami.forEach((q, i) => tratto(pn.c, q, (u) => lerp(i ? 5.5 : 8, 2.6, u) * H.s + e, col, [0.9, 0.4]));
  };
  return {
    scala: lerp(1.46, 1.2, giovane), pelo, calze: mix(pelo, "#5b4030", 0.35), ventre: "#ead9bd", faccia: mix(pelo, "#d9b48c", 0.3), muso: "#f0e4cd", naso: "#2c2220", zoccolo: "#332824", ink: INK,
    iride: "#7a4f2c", iride2: "#33200f", pup: 0.62, palpebra: 0.04, occhio: 1.22,
    gamba: 138, lungo: 54, grosso: 0.86, zampa: 0.86, collo: 88, colloGrosso: 0.88, colloVia: 0.42, testa: 0.96, musoLungo: 0.86, orecchio: 1.25, spaccato: true, coda: "ciuffo",
    mantello(c, { V, CORPO }) {
      // la macchia chiara della gola
      if (V.verso(CORPO.fuori(0.86, Math.PI)) < 0) return;
      const q = [[0.93, 2.6], [0.88, 2.35], [0.83, 2.8], [0.82, 3.5], [0.88, 3.9], [0.93, 3.6]].map(([u, a]) => V.pro(CORPO.pelle(u, a)));
      c.fillStyle = "#ead9bd";
      c.beginPath();
      q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.fill();
    },
    corno: palco,
    polso({ V, pn }, p, giu) {
      // i cordoncini, uno sull'altro verso il ginocchio, ognuno col suo nodo
      const s = V.s;
      for (let i = 0; i < n; i++) {
        const q = V.pro([0, 1, 2].map((j) => p[j] - giu[j] * i * 5.2 + (j === 1 ? 4 : 0)));
        const e = [V.pro(p.map((v, j) => v + giu[j] * 10)), V.pro(p)];
        const l = Math.hypot(e[0][0] - e[1][0], e[0][1] - e[1][1]) || 1;
        const [ux, uy] = [(e[0][0] - e[1][0]) / l, (e[0][1] - e[1][1]) / l];
        const g = 7.6 * s;
        const Q = [-1, 0, 1].map((v) => [q[0] - uy * g * v + ux * 2.4 * s * (1 - v * v), q[1] + ux * g * v + uy * 2.4 * s * (1 - v * v)]);
        const col = CORDE[(i + seme) % CORDE.length];
        tratto(pn.c, Q, 4.4 * s + pn.w * 1.2, INK, [0.9, 0.9]);
        tratto(pn.c, Q, 4.4 * s, col, [0.9, 0.9]);
        const k = Q[1];
        for (const [r, cc] of [[3.4 * s + pn.w * 0.7, INK], [3.4 * s, mix(col, "#fff4dc", 0.25)]] as const) {
          pn.c.fillStyle = cc;
          pn.c.beginPath();
          pn.c.arc(k[0] + ((i % 3) - 1) * 3 * s, k[1], r, 0, 7);
          pn.c.fill();
        }
      }
    },
  };
}
export const FALCATA_GIURATO = falcata(razza({}));
export const pupazzo: Pupazzo<PosaGiurato> = {
  id: "giurato",
  scala: 1.46,
  disegna: (pn: Penna, posto: Posto, posa: PosaGiurato) => zoccoli(pn, { ...posto, s: posto.s * lerp(1, 1.2 / 1.46, posa.giovane ?? 0) }, posa, razza(posa)),
};
