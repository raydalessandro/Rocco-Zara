// cartoni/cel/cast/fagotto/index.ts — Fagotto: uno scoiattolo rosso più piccolo della sua coda.
//
// Comanda la scheda (saga/bible/comprimari/l-aiutante-arlecchino.md, «Morfologia di reference»): rosso
// vivo, ventre crema, le guance mai vuote; IL SEGNO: la nocciolina di pelo bianco sulla punta della coda,
// sempre un battito avanti a lui. Il ciuffo non sta giù. `sacca: 1` tiene la sacca sopra la testa.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, pezzo, tratto } from "../../motore/inchiostro";
import { TAU, clamp, curva, lerp, mix } from "../../motore/numeri";
import { Cranio } from "../lince/cranio";
import { type Banco, type Razza, baffi, peli, tozzo } from "../orso/corpo";
import type { PosaTozzo, Punto } from "../orso/posa";
import { ciuffo, dritto, zona } from "../../attrezzi/corpo/pelle";

export interface PosaFagotto extends PosaTozzo {
  /** il ciuffo: 0 come sempre, 1 e oltre si rizza (tra due schiene spunta quello) */
  ciuffo?: number;
  /** la sacca tenuta sopra la testa, 0…1 */
  sacca?: number;
  /** la coda: 0 a riposo … 1 ritta di colpo */
  coda?: number;
}
export const FALCATA_FAGOTTO = 110;

const K = { pelo: "#b4552e", scuro: "#8a3c20", ventre: "#efe0c8", ink: "#33190f", bianco: "#fbf6ea" };
const TESTA = new Cranio([
  [0, -6, -6, 46],
  [-26, 15, 4, 36],
  [26, 15, 4, 36],
  [0, 11, 28, 28],
  [0, 16, 46, 18],
]);

/** Conta sulle dita: la destra tocca le dita della sinistra, una alla volta, ogni `ogni` secondi. */
export function conta(t: number, ogni = 0.55): Pick<PosaFagotto, "mani"> {
  const n = Math.floor(t / ogni) % 3;
  const f = (t / ogni) % 1;
  const su = Math.sin(Math.PI * clamp(f * 1.6)) * 9;
  return { mani: [[-1 + n * 5, -84 - su, 50], [14, -78, 44]] };
}

function orecchio(b: Banco, d: number, giu: number): void {
  const { pn, w, pro, vede, s } = b;
  const an = d * (0.2 + giu * 0.85);
  const Q = (x: number, y: number, z = 0) => pro([d * 28 + x * Math.cos(an) + y * Math.sin(an), -38 + giu * 6 + x * Math.sin(an) - y * Math.cos(an), -8 + z]);
  const dentro = vede([d * 0.3, 0, 1]) > 0;
  const giro = (k: number, z: number) => dritto(curva([[-13, -8], [-14, 10], [-7, 28], [0, 36], [7, 28], [14, 10], [13, -8]].map(([x, y]) => Q(x * k, y * k + (1 - k) * 6, z)), 5, true));
  // i pennelli in cima alle orecchie
  const pennello = () => { for (const [x, l] of [[-3, 17], [1, 23], [5, 15]]) tratto(pn.c, [Q(x * 0.6, 28), Q(x, 28 + l * 0.6), Q(x * 1.8 + d * 2, 30 + l)], 6 * s, K.scuro, [0.9, 0]); };
  if (!dentro) pennello();
  // di profilo resta lo spessore, non un ago
  pezzo(pn, new Forma().poli(giro(1, 0)).gusci([[...Q(0, -4).slice(0, 2), 8.5 * s], [...Q(0, 25).slice(0, 2), 4.5 * s]]), { base: dentro ? K.pelo : K.scuro, w, ink: K.ink, luce: [2.4 * s, -3 * s], deco: (c) => {
    if (!dentro) return;
    c.fillStyle = "#e0a98c";
    c.beginPath();
    giro(0.62, 2).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    c.fill();
  } });
  if (dentro) pennello();
}

const LUI: Razza = {
  pelo: K.pelo,
  ink: K.ink,
  quattro: [[0, -40, -44, 25], [0, -46, -28, 31], [0, -46, -4, 30], [0, -44, 20, 29], [0, -46, 38, 25], [0, -54, 52, 21], [0, -60, 60, 19]],
  ritta: [[0, -26, -14, 28], [0, -38, -11, 33], [0, -58, -7, 31], [0, -78, -3, 28], [0, -95, 1, 25], [0, -108, 5, 21], [0, -116, 8, 19]],
  dietro: { attacco: [[15, 6, 4], [18, 10, 6]], piede: [[18, -6, -26], [20, -6, 22]], ossa: [22, 22], r: [21, 13, 7.5, 7.5] },
  davanti: { attacco: [[13, 10, 2], [18, 6, 4]], piede: [[13, -6, 38], [13, -6, 38]], ossa: [25, 25], r: [11.5, 9, 7, 7] },
  riposo: [9, -72, 38],
  falcata: 62,
  alza: 17,
  unghie: [K.ink, 3],
  coda: ({ t, k, posa }, va) => {
    const alta = (posa as PosaFagotto).coda ?? 0;
    const p = posa.passo ?? 0;
    // la punta arriva un battito prima di lui
    const S = [[0, 8, -16, 13], [0, 10, -46, 20], [0, -24, -78, 31], [0, -74, -84, 37], [0, -122, -66, 36], [0, -152, -84, 28], [0, -138, -106, 15]];
    const D = [[0, 2, -14, 13], [0, 0, -44, 19], [0, -14, -78, 28], [0, -38, -108, 33], [0, -74, -126, 32], [0, -106, -146, 26], [0, -118, -174, 14]];
    return S.map((q, i) => {
      const u = i / 6;
      const r = q.map((v, j) => lerp(v, D[i][j], clamp(va) * (1 - k)));
      r[0] += Math.sin(t * 2.3 + u * 1.6 + 0.8) * 9 * u + Math.sin(p + 1 + u) * 10 * u * va;
      r[1] += -alta * 18 * u + Math.sin(2 * p + 1.4 + u) * 9 * u * va;
      r[3] *= 1 + 0.22 * alta;
      return r;
    });
  },
  dipingiCoda(c, T, { V, w }) {
    zona(V, T, 0.05, 1, () => -0.45, () => 0.45, 20, 5).colora(c, K.scuro);
    for (let i = 0; i < 26; i++) {
      const u = 0.1 + (i % 13) * 0.068;
      const a = (i < 13 ? 1 : -1) * (0.9 + (i % 3) * 0.55);
      if (V.verso(T.fuori(u, a)) > 0.05) tratto(c, [V.pro(T.pelle(u, a)), V.pro(T.pelle(u + 0.05, a * 1.02)), V.pro(T.pelle(u + 0.1, a * 0.96))], w * 1.1, i % 2 ? K.scuro : mix(K.pelo, "#e08a52", 0.6), [0.1, 0]);
    }
    // la nocciolina bianca
    zona(V, T, 0.9, 1, () => 0, () => TAU, 5, 12).colora(c, K.bianco, 3);
    const p = V.pro(T.C[T.C.length - 1]);
    c.fillStyle = K.bianco;
    c.beginPath();
    c.arc(p[0], p[1], 17 * V.s, 0, TAU);
    c.fill();
  },
  sagoma(F, { V, CORPO }) {
    for (const [u, a, l] of [[0.14, 1.1, 8], [0.14, -1.1, 8], [0.4, 1.5, 7], [0.42, -1.5, 7], [0.76, 2.8, 9], [0.7, 3.4, 9]])
      F.poli(ciuffo(V.pro, CORPO.pelle(u, a, 0.93), CORPO.fuori(u, a), CORPO.lungo(u).map((v) => -v), 8, l));
  },
  dipingi(c, b) {
    const { V, CORPO } = b;
    const largo = (u: number) => Math.PI - 0.95 * Math.sin(Math.PI * clamp(lerp(0.14, 0.76, u)));
    zona(V, CORPO, 0.1, 1, largo, (u) => TAU - largo(u), 24, 10).colora(c, K.ventre);
    peli(c, b, [[0.8, 0.8, 0.1], [0.76, -0.8, 0.1], [0.6, 1.4, 0.1], [0.56, -1.4, 0.1], [0.5, 0.4, 0.1], [0.38, -0.6, 0.1], [0.3, 1.2, 0.1], [0.26, -1.2, 0.1]], K.scuro);
  },
  sopra(b) {
    const k = (b.posa as PosaFagotto).sacca ?? 0;
    if (k > 0.02) sacca(b);
  },
  testa: {
    cranio: TESTA,
    larghe: 3,
    scala: 0.86,
    su: [[0, -18, 20], [0, -34, 12]],
    orecchio,
    sagoma(F, b) {
      // il ciuffo: tre punte che non stanno giù
      const g = (b.posa as PosaFagotto).ciuffo ?? 0;
      const m = Math.sin(b.t * 3.1) * 0.12;
      for (const [x, l, p] of [[-6, 20, -0.55], [2, 30, 0.35], [9, 18, 0.9]]) F.poli(ciuffo(b.pro, [x, -46, 6], [0, -1, 0.1], [(p + m) * (1 - 0.7 * clamp(g)), -0.2 - 0.7 * clamp(g), 0], 6.5, l * (1 + 0.8 * g)));
      for (const d of [-1, 1]) F.poli(ciuffo(b.pro, [d * 56, 24, 0], [d, 0.2, 0], [-d * 0.1, 0.9, 0], 9, 9));
    },
    dipingi(c, b) {
      const { H, vede, h } = b;
      TESTA.sotto(H, [[0, 2], [20, 2], [38, -4], [58, -8], [78, -14], [98, -28]], 70).colora(c, K.ventre);
      if (vede([0, 0, 1]) < 0) return;
      for (const d of [-1, 1]) {
        if (vede([d * 0.5, 0, 0.8]) < 0.1) continue;
        // il cerchio chiaro attorno all'occhio
        const q = h(d * 25, -9, 36, 17);
        c.fillStyle = mix(K.pelo, K.ventre, 0.7);
        c.beginPath();
        c.arc(q[0], q[1], q[2], 0, TAU);
        c.fill();
      }
      TESTA.righe(H, [[[[-8, 48], [-10, 60], [-8, 72]], 4], [[[8, 48], [10, 60], [9, 72]], 4]]).colora(c, K.scuro);
      // le guance piene: una riga tonda
      TESTA.righe(H, [[[[-34, -8], [-44, -26], [-62, -32]], 3.4], [[[34, -8], [44, -26], [62, -32]], 3.4]]).colora(c, "rgba(120,66,40,.7)");
    },
    bocca: { y: 28, z: 63, l: 15 },
    naso: { y: 11, z: 64, r: 6, col: "#5a3024" },
    occhio: { x: 25, y: -9, z: 35, r: 14, a: 0.58, iride: "#6d4526", iride2: "#22130b", pup: 0.6, calma: 0, pelle: mix(K.pelo, K.ventre, 0.55), irr: 1 },
    sopra(b) {
      for (const d of [-1, 1]) baffi(b, d, 13, 56, [[17, 8, 0.9], [21, 22, 1]], 44, "rgba(60,32,20,.6)");
    },
  },
};

/** La sacca in alto, tenuta con tutte e due le zampe: iuta, legata in cima. */
function sacca({ pn, V, mani, w, s, t }: Banco): void {
  const [a, b] = mani;
  const m = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]), (a[2] + b[2]) / 2];
  const q = V.pro([m[0], m[1] - 2, m[2]]);
  const o = Math.sin(t * 5) * 2 * s;
  const F = new Forma().gusci([[q[0] - 24 * s, q[1] - 20 * s, 19 * s], [q[0] + 25 * s, q[1] - 19 * s, 20 * s], [q[0] + o * 0.5, q[1] - 38 * s, 22 * s]]).gusci([[q[0] + o * 0.6, q[1] - 48 * s, 15 * s], [q[0] + o, q[1] - 66 * s, 7 * s]]).gusci([[q[0] + o, q[1] - 66 * s, 6 * s], [q[0] + o - 9 * s, q[1] - 82 * s, 6 * s], [q[0] + o + 9 * s, q[1] - 83 * s, 6 * s]]);
  pezzo(pn, F, { base: "#b89b6c", w, ink: K.ink, luce: [7 * s, -7 * s], deco: (c) => {
    for (const [x, y, x1, y1] of [[-30, -28, -14, -40], [30, -26, 14, -42], [-6, -20, -3, -44]]) tratto(c, [[q[0] + x * s, q[1] + y * s], [q[0] + ((x + x1) / 2 - 2) * s, q[1] + ((y + y1) / 2) * s], [q[0] + x1 * s, q[1] + y1 * s]], w, "rgba(92,68,38,.6)", [0.1, 0]);
    tratto(c, [[q[0] + o - 12 * s, q[1] - 66 * s], [q[0] + o, q[1] - 63 * s], [q[0] + o + 12 * s, q[1] - 67 * s]], w * 2.4, "#6d4a2a", [0.8, 0.8]);
  } });
}
const SU: readonly [Punto, Punto] = [[-19, -196, 14], [19, -196, 14]];

function fagotto(pn: Penna, posto: Posto, posa: PosaFagotto): void {
  const k = clamp(posa.sacca ?? 0);
  // con la sacca in alto le braccia si allungano: ci mette tutto
  if (k > 0.02) return tozzo(pn, posto, { ...posa, mani: SU, opera: k }, LUI);
  tozzo(pn, posto, posa, LUI);
}
export const pupazzo: Pupazzo<PosaFagotto> = { id: "fagotto", scala: 1.1, disegna: fagotto };
