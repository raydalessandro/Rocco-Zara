// cartoni/cel/cast/orso/index.ts — il Giurato della parola data (Saldo): orso bruno, massiccio, serio.
//
// Comanda la scheda (saga/bible/comprimari/il-giurato.md, «Morfologia di reference»): la gobba alta, il
// muso quadrato, gli occhi piccoli e incassati, le cicatrici sugli avambracci; IL SEGNO: la fascia di pelo
// consumata in diagonale sulla spalla sinistra e un'unghia davanti spezzata. Con `fascia` 1 porta la
// fascia di cuoio della scorta (ep07 e ep08), senza si vede il pelo schiacciato che ha lasciato.
// Fa eccezione la grandezza degli occhi (docs/STILE_CARTONI.md): qui poco, perché resti serio.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { tratto } from "../../motore/inchiostro";
import { type P, TAU, clamp, curva, lerp, mix } from "../../motore/numeri";
import { Cranio } from "../lince/cranio";
import { Toppa, ciuffo, zona } from "../../attrezzi/corpo/pelle";
import { type Banco, type Razza, orecchioTondo, peli, tozzo } from "./corpo";
import type { PosaTozzo, Punto } from "./posa";

export interface PosaOrso extends PosaTozzo {
  /** la fascia di cuoio addosso: 1 c'è, 0 no (si vede il segno) */
  fascia?: number;
  /** la fascia tolta, appesa alla zampa sinistra, 0…1 (ep08 s19) */
  inMano?: number;
}
/** La zampa destra che tocca la fascia sulla spalla sinistra. Dentro la posa: `mani: SULLA_FASCIA`. */
export const SULLA_FASCIA: readonly [Punto, null] = [[34, -164, 70], null];

const K = { pelo: "#5b4632", chiaro: "#8a7458", scuro: "#3d2e21", ink: "#241812", cuoio: "#8c5a33", cuoioScuro: "#4d2f1b" };
/** Dalla spalla sinistra, per il petto, al fianco destro, e su per la schiena. */
const GIRO: readonly P[] = [[0.88, 0.75], [0.8, 1.7], [0.64, 2.6], [0.48, 3.5], [0.36, 4.5], [0.42, 5.5], [0.66, 6.3], [0.88, 7.03]];
/** Il pezzo che passa sopra la spalla, davanti alla zampa. */
const TUTTO = curva(GIRO, 6);
const SPALLA: readonly P[] = [...TUTTO.slice(-9, -1).map(([u, a]) => [u, a - TAU]), ...TUTTO.slice(0, 16)].filter((_, i) => i % 2 === 0);
const TESTA = new Cranio([
  [0, -8, -6, 55],
  [-26, 12, 0, 40],
  [26, 12, 0, 40],
  [0, 8, 34, 32],
  [-13, 14, 56, 21],
  [13, 14, 56, 21],
  [0, 24, 50, 19],
  [0, 26, 8, 38],
]);

export const SALDO: Razza = {
  pelo: K.pelo,
  ink: K.ink,
  quattro: [[0, -134, -108, 48], [0, -140, -76, 60], [0, -134, -24, 61], [0, -138, 30, 64], [0, -160, 74, 64], [0, -160, 114, 47], [0, -160, 138, 42]],
  ritta: [[0, -56, -34, 66], [0, -74, -26, 78], [0, -108, -16, 78], [0, -142, -8, 77], [0, -172, -6, 71], [0, -200, 12, 54], [0, -214, 26, 45]],
  dietro: { attacco: [[27, 16, 4], [46, 16, 12]], piede: [[34, -15, -84], [82, -17, 58]], ossa: [62, 62], r: [44, 28, 20, 21] },
  davanti: { attacco: [[34, 22, -4], [50, 12, 10]], piede: [[34, -15, 76], [34, -15, 76]], ossa: [70, 72], r: [38, 27, 21, 20] },
  riposo: [50, -24, 66],
  falcata: 100,
  alza: 24,
  unghie: ["#2c221c", 13],
  spezzata: [0, 1],
  coda: () => [[0, -6, -34, 16], [0, 2, -46, 15], [0, 12, -52, 9]],
  sagoma(F, { V, CORPO }) {
    for (const [u, a, l] of [[0.1, 0.9, 13], [0.1, -0.9, 13], [0.3, 1.6, 12], [0.34, -1.6, 12], [0.56, 1.4, 12], [0.54, -1.3, 12], [0.66, 0.1, 15], [0.6, -0.3, 13], [0.72, 0.6, 14], [0.78, 1.5, 12], [0.76, -1.5, 12], [0.84, 0, 12], [0.7, 2.9, 13], [0.62, 3.4, 12], [0.44, 3.1, 11]])
      F.poli(ciuffo(V.pro, CORPO.pelle(u, a, 0.94), CORPO.fuori(u, a), CORPO.lungo(u).map((v) => -v), 15, l));
  },
  dipingi(c, b) {
    const { V, CORPO } = b;
    zona(V, CORPO, 0.2, 0.86, (u) => Math.PI - 0.72 * Math.sin(Math.PI * clamp((u - 0.14) / 0.8)), (u) => Math.PI + 0.72 * Math.sin(Math.PI * clamp((u - 0.14) / 0.8)), 24, 8).colora(c, mix(K.pelo, K.chiaro, 0.42));
    peli(c, b, [[0.86, -0.8, 0.07], [0.78, 0.5, 0.08], [0.72, -0.4, 0.08], [0.64, 1.2, 0.08], [0.6, -1.2, 0.08], [0.52, 0.3, 0.08], [0.46, -0.7, 0.08], [0.4, 1.5, 0.07], [0.34, 0.8, 0.08], [0.28, -1.4, 0.07], [0.2, 0.1, 0.07], [0.6, 2.8, 0.05], [0.5, 3.4, 0.05], [0.4, 2.9, 0.05]], mix(K.pelo, K.scuro, 0.75), 1.1);
    segno(c, b, GIRO);
  },
  addosso(b, spalle) {
    if ((b.posa as PosaOrso).fascia) fascia(b, spalle);
    else if (spalle) segno(b.pn.c, b, SPALLA.slice(3, -3));
  },
  dipingiZampa(c, { V, w }, _i, g, p) {
    // le cicatrici sugli avambracci: tre, chiare
    for (const [u, e] of [[0.3, -5], [0.45, 3], [0.6, -2]]) {
      const q = V.pro([0, 1, 2].map((j) => lerp(g[j], p[j], u)));
      const s = V.s;
      tratto(c, [[q[0] - 11 * s, q[1] - (5 + e) * s], [q[0], q[1] - 1 * s], [q[0] + 10 * s, q[1] + (4 + e * 0.4) * s]], w * 1.5, "#a48a6c", [0.1, 0.1]);
    }
  },
  sopra(b) {
    const m = (b.posa as PosaOrso).inMano ?? 0;
    if (m > 0.02) appesa(b, m);
  },
  testa: {
    cranio: TESTA,
    larghe: 3,
    scala: 1.02,
    su: [[0, -22, 26], [0, -34, 16]],
    orecchio: (b, d, giu) => orecchioTondo(b, d, giu, [41, -44, -14, 16], K.pelo, mix(K.pelo, "#b08a68", 0.6)),
    sagoma(F, { pro }) {
      for (const d of [-1, 1])
        for (const [a, y, z, l] of [[60, 18, -4, 13], [54, 38, 0, 13]]) F.poli(ciuffo(pro, [d * a * 0.93, y, z], [d, 0.1, 0], [-d * 0.15, 0.9, 0], 12, l));
      F.poli(ciuffo(pro, [-3, -60, -6], [0, -1, 0], [0.3, -0.1, -0.7], 9, 10));
    },
    dipingi(c, b) {
      const { H, vede, pro, h } = b;
      if (vede([0, 0, 1]) > -0.2) {
        // il muso chiaro, quadrato
        c.fillStyle = K.chiaro;
        c.beginPath();
        curva([[-15, -4, 62], [15, -4, 62], [33, 10, 46], [30, 34, 40], [0, 44, 44], [-30, 34, 40], [-33, 10, 46]].map(pro), 6, true).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
        c.fill();
        for (const d of [-1, 1]) {
          if (vede([d * 0.5, 0, 0.8]) < 0.1) continue;
          const q = h(d * 25, -14, 44, 17);
          c.fillStyle = "rgba(50,36,26,.24)"; // l'occhio incassato
          c.beginPath();
          c.arc(q[0], q[1], q[2], 0, TAU);
          c.fill();
        }
      }
      TESTA.righe(H, [[[[-8, 52], [-10, 64], [-8, 76]], 4], [[[9, 50], [12, 62], [11, 74]], 4], [[[-60, 8], [-70, -4], [-72, -18]], 5], [[[60, 8], [70, -4], [72, -18]], 5]]).colora(c, mix(K.pelo, K.scuro, 0.7));
    },
    bocca: { y: 33, z: 73, l: 26 },
    naso: { y: 4, z: 75, r: 10, col: "#241a16" },
    occhio: { x: 24, y: -13, z: 45, r: 10.5, a: 0.5, iride: "#8a5a30", iride2: "#3b2415", pup: 0.5, calma: 0.16, pelle: mix(K.pelo, K.scuro, 0.35), irr: 1 },
    sopra(b) {
      // il sopracciglio dritto di chi prende sul serio
      const { pn, pro, vede, w, posa } = b;
      const tr = posa.triste ?? 0;
      for (const d of [-1, 1]) if (vede([d * 0.5, 0, 0.8]) > 0.15) tratto(pn.c, [[d * 11, -26 - 8 * tr - 4 * (posa.sorpresa ?? 0) + 4 * (posa.rabbia ?? 0), 55], [d * 24, -30 - 4 * (posa.sorpresa ?? 0), 50], [d * 38, -26 + 6 * tr, 36]].map(pro), w * 3.4, K.scuro, [0.5, 0.2]);
    },
  },
};

/** Un nastro steso sul corpo, della stessa larghezza dappertutto: il bordo si misura nello spazio, non sulla pelle. */
function nastro({ V, CORPO }: Banco, giro: readonly P[], larga: number): Toppa {
  const toppa = new Toppa();
  const Q = curva(giro, 5);
  const C = Q.map(([u, a]) => CORPO.pelle(u, a, 1.015));
  let prima: { l: number[]; r: number[]; v: number } | null = null;
  C.forEach((p, i) => {
    const [a, b] = [C[Math.max(0, i - 2)], C[Math.min(C.length - 1, i + 2)]];
    const n = CORPO.fuori(Q[i][0], Q[i][1]);
    const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const f = [n[1] * v[2] - n[2] * v[1], n[2] * v[0] - n[0] * v[2], n[0] * v[1] - n[1] * v[0]];
    const l = Math.hypot(...f) || 1;
    const lato = (k: number) => V.pro(p.map((q, j) => q + ((f[j] / l) * k * larga) / 2));
    const ora = { l: lato(1), r: lato(-1), v: V.verso(n) };
    if (prima && prima.v + ora.v > -0.05) toppa.quadro([prima.l, ora.l, ora.r, prima.r]);
    prima = ora;
  });
  return toppa;
}

/** Il segno: il pelo consumato e schiacciato dove sta la fascia. Resta anche sotto. */
function segno(c: CanvasRenderingContext2D, b: Banco, giro: readonly P[]): void {
  const { V, CORPO, w } = b;
  nastro(b, giro, 21).colora(c, mix(K.pelo, K.chiaro, 0.72));
  curva(giro, 8).forEach(([u, a], i) => {
    if (i % 2 && V.verso(CORPO.fuori(u, a)) > 0.1) tratto(c, [V.pro(CORPO.pelle(u + 0.016, a - 0.05)), V.pro(CORPO.pelle(u - 0.016, a + 0.07))], w * 0.8, "rgba(61,46,33,.55)", [0.3, 0.3]);
  });
}

function fascia(b: Banco, spalle: boolean): void {
  const { pn, V, CORPO, w } = b;
  const { c } = pn;
  const giro = spalle ? SPALLA : GIRO;
  const Q = curva(giro, 8);
  // il cuoio ha uno spessore: prima l'inchiostro, poi il colore, poi le cuciture
  for (const [l, col] of [[25, K.ink], [20, K.cuoio]] as const) nastro(b, giro, l).colora(c, col, col === K.ink ? w * 0.8 : 0.7);
  for (const lato of [-1, 1])
    for (let i = 0; i < Q.length - 1; i += 1.5) {
      const j = Math.floor(i);
      const [u, a] = Q[j];
      const [u1, a1] = Q[j + 1];
      if (V.verso(CORPO.fuori(u, a)) < 0.08) continue;
      const o = lato * 0.017;
      tratto(c, [V.pro(CORPO.pelle(u + o, a + lato * 0.03, 1.02)), V.pro(CORPO.pelle(lerp(u, u1, 0.6) + o, lerp(a, a1, 0.6) + lato * 0.03, 1.02))], w * 0.7, K.cuoioScuro, [0.6, 0.6]);
    }
  // la fibbia d'osso sul petto
  const [u, a] = [0.6, 2.8];
  if (spalle && V.verso(CORPO.fuori(u, a)) > 0.1) {
    const q = V.pro(CORPO.pelle(u, a, 1.03));
    const s = V.s;
    c.save();
    c.translate(q[0], q[1]);
    c.rotate(0.75);
    c.fillStyle = K.ink;
    c.fillRect(-10 * s - w, -13 * s - w, 20 * s + 2 * w, 26 * s + 2 * w);
    c.fillStyle = "#d8c7a2";
    c.fillRect(-10 * s, -13 * s, 20 * s, 26 * s);
    c.fillStyle = K.cuoio;
    c.fillRect(-5 * s, -8 * s, 10 * s, 16 * s);
    c.restore();
  }
}

/** La fascia tolta: un nastro di cuoio che pende dalla zampa. */
function appesa({ pn, V, mani, w, t }: Banco, m: number): void {
  const { c } = pn;
  const [x, y, z] = mani[1];
  const L = 96 * m;
  const onda = (u: number) => Math.sin(t * 1.4 - u * 2) * 5 * u;
  for (const [k, giu] of [[-1, 1], [1, 0.8]]) {
    const Q = [0, 0.3, 0.65, 1].map((u) => V.pro([x + k * 13 * u + onda(u), Math.min(-4, y + 6 + L * giu * u), z + 12]));
    tratto(c, Q, 17 * V.s + w * 2, K.ink, [1, 1]);
    tratto(c, Q, 17 * V.s, k < 0 ? mix(K.cuoio, K.cuoioScuro, 0.35) : K.cuoio, [1, 1]);
  }
  const q = V.pro([x, y + 2, z + 16]);
  c.fillStyle = K.pelo;
  c.beginPath();
  c.ellipse(q[0], q[1], 20 * V.s, 12 * V.s, 0, 0, TAU);
  c.fill();
}

const orso = (pn: Penna, posto: Posto, posa: PosaOrso) => tozzo(pn, posto, posa, SALDO);
export const pupazzo: Pupazzo<PosaOrso> = { id: "orso", scala: 2.35, disegna: orso };
