// cartoni/cel/cast/sorcio/index.ts — Sòrcio: tondo, basso, le palpebre sempre a mezz'asta.
//
// Comanda la scheda (saga/bible/comprimari/sorcio.md, «Morfologia di reference»): grigio, il ventre
// impolverato; IL SEGNO: l'orecchio destro con la tacca a V e i baffi asimmetrici, metà mozzi, col
// muso che pende dalla parte corta; la coda nuda con un anello più chiaro. Quando serve, è una cosa:
// `cosa: 1`, immobile, senza respiro.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, clamp, curva, lerp, mix } from "../../motore/numeri";
import { Cranio } from "../lince/cranio";
import { type Banco, type Razza, baffi, peli, tozzo } from "../orso/corpo";
import type { PosaTozzo } from "../orso/posa";
import { ciuffo, dritto, strisce, zona } from "../../attrezzi/corpo/pelle";

export interface PosaSorcio extends PosaTozzo {
  /** fa la cosa: si chiude a palla, occhi chiusi, 0…1. Non passare `resp` né sbattere gli occhi */
  cosa?: number;
  /** il capo di una corda tra i denti, 0…1 */
  corda?: number;
  /** i baffi che tremano, 0…1: il resto è immobile */
  trema?: number;
}
export const FALCATA_SORCIO = 76;

const K = { pelo: "#6e675f", scuro: "#4d4741", ventre: "#b9a98f", pelle: "#c79a8a", ink: "#241d1a" };
const TESTA = new Cranio([
  [0, -4, -6, 48],
  [-22, 13, 0, 36],
  [22, 13, 0, 36],
  [-2, 12, 30, 30],
  [-3, 17, 52, 20],
  [-4, 19, 62, 14],
]);

/** L'orecchio: una foglia tonda e sottile; quello destro ha la tacca. */
function orecchio(b: Banco, d: number, giu: number): void {
  const { pn, w, pro, vede, s } = b;
  const [cx, cy, cz] = [d * 38, -48 + giu * 16, -10];
  const an = d * (0.42 + giu * 0.7);
  const Q = (a: number, r: number, z = 0) => {
    const [x, y] = [Math.sin(a) * r * 27, -Math.cos(a) * r * 30 - 4];
    return pro([cx + x * Math.cos(an) - y * Math.sin(an), cy + x * Math.sin(an) + y * Math.cos(an), cz + z + d * x * 0.12]);
  };
  const giro = (k: number, z: number) => {
    const P: number[][] = [];
    for (let i = 0; i <= 28; i++) {
      const a = -2.5 + (i / 28) * 5;
      // la tacca a V: netta, in alto verso fuori
      const v = d < 0 ? clamp(1 - Math.abs(a + 0.75) / 0.24) : 0;
      P.push(Q(a, k * (1 - 0.46 * v), z));
    }
    return dritto(P);
  };
  const dentro = vede([d * 0.3, 0, 1]) > 0;
  // di profilo resta lo spessore della cartilagine, non un ago
  const spessa = [[Math.PI, 0.5, 8], [0, 0.45, 9], [0, 0.78, 7]].map(([a, r, q]) => [...Q(a, r).slice(0, 2), q * s]);
  pezzo(pn, new Forma().poli(giro(1, 0)).catena(spessa), {
    base: dentro ? mix(K.pelo, K.pelle, 0.25) : K.scuro, w, ink: K.ink, luce: [3 * s, -4 * s],
    deco: (c) => {
      if (!dentro) return;
      c.fillStyle = K.pelle;
      c.beginPath();
      giro(0.74, 2).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
      c.fill();
    },
  });
}

const LUI: Razza = {
  pelo: K.pelo,
  zampe: mix(K.pelo, K.pelle, 0.55),
  ink: K.ink,
  quattro: [[0, -44, -50, 32], [0, -52, -34, 42], [0, -55, -6, 45], [0, -50, 22, 40], [0, -45, 42, 32], [0, -44, 56, 26], [0, -46, 64, 24]],
  ritta: [[0, -32, -14, 38], [0, -46, -10, 46], [0, -66, -6, 46], [0, -86, -2, 41], [0, -103, 2, 34], [0, -116, 8, 28], [0, -123, 12, 25]],
  dietro: { attacco: [[20, 8, 4], [22, 12, 8]], piede: [[24, -6, -26], [25, -6, 26]], ossa: [21, 21], r: [21, 14, 8, 7.5] },
  davanti: { attacco: [[17, 10, 2], [24, 6, 6]], piede: [[18, -6, 42], [17, -6, 40]], ossa: [25, 25], r: [13, 9.5, 7, 7] },
  riposo: [11, -70, 48],
  falcata: 44,
  alza: 11,
  unghie: ["#8a7a6c", 3.5],
  coda: ({ t, k, posa }, va) => {
    const fermo = 1 - clamp((posa as PosaSorcio).cosa ?? 0);
    return [0, 1, 2, 3, 4, 5].map((i) => {
      const u = i / 5;
      const onda = Math.sin(t * 1.6 - i * 0.9) * 12 * u * (0.4 + va) * fermo;
      return [lerp(0, lerp(26, 74, k), u * u) + onda, lerp(6, 60, Math.min(1, u * 2.4)), lerp(-24, lerp(-152, -84, k), u), lerp(9, 3.2, u)];
    });
  },
  dipingiCoda(c, T, { V }) {
    zona(V, T, 0, 1, () => 0, () => TAU, 14, 10).colora(c, K.pelle, 2);
    for (let i = 1; i < 14; i++) strisce(V, T, [[[[i / 14, -1.4], [i / 14, 0], [i / 14, 1.4]], 1.4, [0.8, 0.8]]]).colora(c, "rgba(96,62,52,.6)", 0.3);
    // l'anello chiaro: una vecchia medicazione
    zona(V, T, 0.56, 0.66, () => 0, () => TAU, 4, 10).colora(c, "#ecd8c6", 2);
  },
  sagoma(F, { V, CORPO }) {
    for (const [u, a, l] of [[0.12, 1, 10], [0.12, -1, 10], [0.34, 1.5, 9], [0.36, -1.5, 9], [0.56, 1.4, 9], [0.54, -1.4, 8], [0.7, 0.1, 9], [0.74, 1.6, 8], [0.72, -1.6, 8]])
      F.poli(ciuffo(V.pro, CORPO.pelle(u, a, 0.93), CORPO.fuori(u, a), CORPO.lungo(u).map((v) => -v), 10, l));
  },
  dipingi(c, b) {
    const { V, CORPO } = b;
    const largo = (u: number) => Math.PI - 0.85 * Math.sin(Math.PI * clamp(lerp(0.1, 0.8, u)));
    zona(V, CORPO, 0.1, 1, largo, (u) => TAU - largo(u), 24, 10).colora(c, K.ventre);
    peli(c, b, [[0.84, 0.8, 0.09], [0.8, -0.8, 0.09], [0.68, 1.4, 0.1], [0.66, -1.3, 0.1], [0.56, 0.4, 0.1], [0.54, -0.5, 0.1], [0.42, 1.3, 0.1], [0.4, -1.4, 0.1], [0.3, 0.7, 0.09], [0.26, -0.8, 0.09]], K.scuro);
    // la polvere, sulla pancia e sui fianchi
    for (const [u, a, r] of [[0.3, 2.9, 7], [0.36, 3.5, 5], [0.24, 1.7, 6], [0.2, -1.5, 7], [0.46, -1.9, 4]]) {
      if (V.verso(CORPO.fuori(u, a)) < 0.2) continue;
      const q = V.pro(CORPO.pelle(u, a));
      c.fillStyle = "rgba(214,200,176,.5)";
      c.beginPath();
      c.ellipse(q[0], q[1], r * V.s, r * 0.6 * V.s, 0.3, 0, TAU);
      c.fill();
    }
  },
  testa: {
    cranio: TESTA,
    larghe: 3,
    scala: 0.84,
    su: [[0, -14, 24], [0, -33, 14]],
    orecchio,
    sagoma(F, { pro }) {
      for (const d of [-1, 1]) F.poli(ciuffo(pro, [d * 50, 24, -2], [d, 0.2, 0], [-d * 0.1, 0.9, 0], 9, 9));
      F.poli(ciuffo(pro, [-4, -48, 2], [0, -1, 0], [0.5, -0.1, -0.5], 7, 11));
      F.poli(ciuffo(pro, [7, -47, 0], [0, -1, 0], [0.6, -0.1, -0.4], 6, 7));
    },
    dipingi(c, b) {
      const { H, vede } = b;
      TESTA.sotto(H, [[0, -4], [18, -6], [36, -12], [58, -12], [80, -12], [98, -22]], 72).colora(c, K.ventre);
      if (vede([0, 0, 1]) < 0) return;
      TESTA.righe(H, [[[[-8, 44], [-11, 56], [-9, 68]], 4], [[[9, 46], [12, 58], [11, 70]], 4], [[[-60, 10], [-70, 0], [-72, -12]], 5], [[[60, 10], [70, 0], [72, -12]], 5]]).colora(c, K.scuro);
    },
    bocca: { y: 31, z: 66, l: 17 },
    naso: { y: 14, z: 77, r: 6.5, col: "#b0756a" },
    occhio: { x: 22, y: -9, z: 38, r: 12, a: 0.55, iride: "#8a7140", iride2: "#2f2417", pup: 0.5, calma: 0.38, pelle: mix(K.pelo, K.scuro, 0.3), irr: 0.92 },
    sopra(b) {
      const { pn, pro, w, posa, t } = b;
      const { corda = 0, trema = 0 } = posa as PosaSorcio;
      const m = trema * Math.sin(t * 52) * 5;
      // a destra (sua) corti e mozzi, a sinistra lunghi
      baffi(b, -1, 14, 62, [[19, 15 + m, 0.7], [23, 24 - m, 0.5], [26, 33 + m, 0.62]], 34, "rgba(250,244,232,.92)");
      baffi(b, 1, 10, 62, [[18, 4 + m * 1.6, 1], [22, 22 - m * 1.6, 1.08], [26, 40 + m * 1.6, 0.95]], 64, "rgba(250,244,232,.92)");
      if (corda > 0.02) {
        // il capo di corda tra i denti: un pezzo che pende da una parte
        const Q = [[-13, 32, 70], [8, 33, 73], [24, 38, 62], [32, 38 + 34 * corda, 56], [30, 38 + 60 * corda, 54]].map(pro);
        tratto(pn.c, Q, 9 * H(b) + w * 1.6, K.ink, [1, 1]);
        tratto(pn.c, Q, 9 * H(b), "#c2a36c", [1, 1]);
        const G = curva(Q, 5);
        for (let i = 2; i < G.length - 1; i += 2) tratto(pn.c, [[G[i][0] - 3 * H(b), G[i][1] - 3 * H(b)], [G[i][0] + 3 * H(b), G[i][1] + 3 * H(b)]], w * 0.7, "rgba(80,56,32,.8)", [0.5, 0.5]);
      }
    },
  },
};
const H = (b: Banco) => b.H.s;

/** Chiuso a palla: la testa rientra, le zampe spariscono sotto. */
const PALLA: readonly P[] = [[0, -38, -30, 34], [0, -46, -20, 42], [0, -50, -2, 46], [0, -48, 16, 43], [0, -43, 30, 37], [0, -38, 36, 30], [0, -34, 38, 27]];

function sorcio(pn: Penna, posto: Posto, posa: PosaSorcio): void {
  const k = clamp(posa.cosa ?? 0);
  if (k < 0.01) return tozzo(pn, posto, posa, LUI);
  const r = clamp(posa.ritta ?? 1);
  const via = (i: number) => PALLA[i].map((v, j) => lerp(lerp(LUI.quattro[i][j], LUI.ritta[i][j], r), v, k));
  const Q = [0, 1, 2, 3, 4, 5, 6].map(via);
  const chiusa: Razza = { ...LUI, quattro: Q, ritta: Q, davanti: { ...LUI.davanti, piede: [[16, -5, lerp(42, 34, k)], [16, -5, lerp(40, 34, k)]] }, riposo: [lerp(11, 14, k), lerp(-70, -8, k), lerp(48, 44, k)] };
  tozzo(pn, posto, { ...posa, ritta: lerp(r, 0, k), testaPitch: lerp(posa.testaPitch ?? 0, 0.42, k), testaYaw: lerp(posa.testaYaw ?? (posa.yaw ?? 0.6) * 0.85, posa.yaw ?? 0.6, k), chiuso: Math.max(posa.chiuso ?? 0, k > 0.6 ? 1 : k), orecchie: [lerp(posa.orecchie?.[0] ?? 0, 0.8, k), lerp(posa.orecchie?.[1] ?? 0, 0.8, k)], resp: (posa.resp ?? 0) * (1 - k) }, chiusa);
}
export const pupazzo: Pupazzo<PosaSorcio> = { id: "sorcio", scala: 1.08, disegna: sorcio };
