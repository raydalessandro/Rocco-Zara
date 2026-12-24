// cartoni/cel/cast/riccio/index.ts — i ricci della Gente delle Conche: una siepe che cammina.
//
// Il capocorda (`capo: 1`) porta le caviglie di legno infilzate sugli aculei, «una siepe che cammina
// carica» (prosa di ep05). Gli altri cambiano col `seme`. La corda: `corda: 1` gli pende di traverso.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, pezzo, tratto } from "../../motore/inchiostro";
import { type P, curva, dado, mix } from "../../motore/numeri";
import { Cranio } from "../lince/cranio";
import { type Banco, type Razza, baffi, orecchioTondo, tozzo } from "../orso/corpo";
import type { PosaTozzo } from "../orso/posa";
import { dritto, strisce, zona } from "../../attrezzi/corpo/pelle";

export interface PosaRiccio extends PosaTozzo {
  /** 1 = il capocorda, con le caviglie di legno sugli aculei */
  capo?: number;
  /** la corda a tracolla, 0 o 1 */
  corda?: number;
  /** gli aculei ritti, 0…1 */
  ritti?: number;
}
/** Quanta strada fa in un ciclo di passo, di profilo: corre a passettini. */
export const FALCATA_RICCIO = 80;

const INK = "#2a1d15";
const TESTA = new Cranio([
  [0, -4, -8, 47],
  [-22, 12, -2, 35],
  [22, 12, -2, 35],
  [0, 10, 28, 28],
  [0, 14, 50, 18],
  [0, 15, 64, 12],
]);
/** Gli aculei della schiena: a file sfalsate, dalla groppa al collo. [u, a, lungo] */
const ACULEI: readonly P[] = (() => {
  const r = dado(17);
  const Q: number[][] = [];
  for (let i = 0; i < 13; i++) for (let j = 0; j < 9; j++) Q.push([0.02 + i * 0.076 + (r() - 0.5) * 0.02, (j - 4 + (i % 2 ? 0.5 : 0)) * 0.44 + (r() - 0.5) * 0.12, 0.85 + r() * 0.35]);
  return Q.filter(([, a]) => Math.abs(a) < 1.95);
})();
/** Quelli della groppa, che girano attorno al sedere: [quanto è girata indietro, a, lungo] */
const SULLA_GROPPA: readonly P[] = (() => {
  const r = dado(41);
  const Q: number[][] = [];
  for (const [i, n] of [9, 8, 6, 3].entries()) for (let j = 0; j < n; j++) Q.push([0.3 + i * 0.36, (j - (n - 1) / 2) * (3.7 / 9) * (1 + i * 0.05) + (r() - 0.5) * 0.12, 0.85 + r() * 0.35]);
  return Q;
})();
/** E quelli della testa: [longitudine, latitudine]. */
const SULLA_TESTA: readonly P[] = (() => {
  const r = dado(23);
  const Q: number[][] = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 17; j++) Q.push([(j - 8 + (i % 2 ? 0.5 : 0)) * 22 + (r() - 0.5) * 6, 86 - i * 17, 0.85 + r() * 0.35]);
  // la faccia resta scoperta
  return Q.filter(([lon, lat]) => lat > 52 || Math.abs(lon) > 100 - lat * 0.55);
})();

export function razza(posa: PosaRiccio): Razza {
  const d = dado((posa.seme ?? 0) + 5);
  const capo = !!posa.capo;
  const aculeo = capo ? "#6a4f38" : mix("#6a4f38", "#544a42", d());
  const punta = capo ? "#d8c39a" : mix("#d8c39a", "#c3b69c", d());
  const muso = capo ? "#d9b98d" : mix("#d9b98d", "#cdb79a", d());
  const lungo = 17 * (1 + 0.35 * (posa.ritti ?? 0));
  const alza = 0.55 + 0.4 * (posa.ritti ?? 0);
  /** un aculeo sulla schiena: base e punta nello spazio del corpo */
  const diSchiena = ({ CORPO }: Banco, [u, a, k]: P) => {
    const b = CORPO.pelle(u, a, 0.97);
    const f = CORPO.fuori(u, a);
    const l = CORPO.lungo(u);
    return [b, b.map((v, j) => v + (f[j] * alza - l[j] * 0.75) * lungo * k)];
  };
  const diGroppa = ({ CORPO }: Banco, [g, a, k]: P) => {
    const [o, f, l] = [CORPO.centro(0), CORPO.fuori(0, a), CORPO.lungo(0)];
    const n = f.map((v, j) => v * Math.cos(g) - l[j] * Math.sin(g));
    const b = n.map((v, j) => o[j] + v * o[3] * 0.97);
    return { n, A: b, Z: b.map((v, j) => v + (n[j] * (alza + 0.2) + [0, 0.45, 0][j]) * lungo * k) };
  };
  const diTesta = ([lon, lat, k]: P) => {
    const b = TESTA.pelle(lon, lat, 0.97);
    const v = Cranio.verso(lon, lat);
    return [b, b.map((q, j) => q + (v[j] * (alza + 0.25) + [0, -0.15, -0.8][j]) * lungo * 0.95 * k)];
  };
  const triangolo = (A: P, Z: P, r: number) => {
    const l = Math.hypot(Z[0] - A[0], Z[1] - A[1]) || 1;
    const n = [(-(Z[1] - A[1]) / l) * r, ((Z[0] - A[0]) / l) * r];
    return dritto([[A[0] + n[0], A[1] + n[1]], [Z[0], Z[1]], [A[0] - n[0], A[1] - n[1]]]);
  };
  const spina = (c: CanvasRenderingContext2D, b: Banco, A: P, Z: P) => {
    const m = (u: number) => [A[0] + (Z[0] - A[0]) * u, A[1] + (Z[1] - A[1]) * u];
    tratto(c, [A, m(0.5), Z], b.w * 2.1, mix(aculeo, "#2d211a", 0.5), [0.9, 0]);
    tratto(c, [m(0.5), m(0.75), Z], b.w * 1.5, punta, [0.4, 0]);
  };
  return {
    pelo: mix(muso, "#a07c56", 0.35),
    zampe: mix(muso, "#8a6748", 0.5),
    ink: INK,
    quattro: [[0, -40, -46, 28], [0, -48, -30, 38], [0, -53, -4, 42], [0, -51, 22, 39], [0, -45, 42, 31], [0, -42, 56, 25], [0, -42, 64, 22]],
    ritta: [[0, -30, -14, 34], [0, -44, -11, 42], [0, -65, -7, 44], [0, -87, -3, 41], [0, -106, 1, 35], [0, -120, 7, 28], [0, -128, 11, 25]],
    dietro: { attacco: [[18, 8, 4], [20, 12, 8]], piede: [[21, -6, -28], [22, -7, 18]], ossa: [21, 21], r: [17, 12, 8.5, 8.5] },
    davanti: { attacco: [[17, 8, 2], [25, 6, 6]], piede: [[19, -6, 40], [19, -6, 40]], ossa: [26, 26], r: [13, 10, 8, 8] },
    riposo: [13, -72, 46],
    falcata: 42,
    alza: 11,
    unghie: ["#3a2a20", 4.5],
    sagoma(F, b) {
      for (const q of ACULEI) {
        const [A, Z] = diSchiena(b, q).map((p) => b.V.pro(p));
        F.poli(triangolo(A, Z, 5.2 * b.s));
      }
      for (const q of SULLA_GROPPA) {
        const { A, Z } = diGroppa(b, q);
        F.poli(triangolo(b.V.pro(A), b.V.pro(Z), 5.2 * b.s));
      }
    },
    dipingi(c, b) {
      const { V, CORPO } = b;
      zona(V, CORPO, 0, 1, () => -1.95, () => 1.95, 24, 14).colora(c, aculeo, 2);
      // la punta della sagoma è fatta di aculei: del loro colore
      for (const q of ACULEI) {
        const [A0, Z0] = diSchiena(b, q);
        const [A, Z] = [V.pro(A0), V.pro(Z0)];
        if (V.verso(CORPO.fuori(q[0], q[1])) < -0.35) continue;
        c.fillStyle = aculeo;
        c.beginPath();
        triangolo(A, Z, 6.4 * b.s).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
        c.fill();
      }
      const dietro = SULLA_GROPPA.map((q) => diGroppa(b, q)).filter(({ n }) => V.verso(n) > -0.15).map(({ A, Z }) => [V.pro(A), V.pro(Z)]);
      c.fillStyle = aculeo;
      for (const [A, Z] of dietro) {
        c.beginPath();
        c.arc(A[0], A[1], 11 * b.s, 0, 7);
        triangolo(A, Z, 9 * b.s).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
        c.fill();
      }
      for (const [A, Z] of dietro) spina(c, b, A, Z);
      for (const q of ACULEI) {
        if (V.verso(CORPO.fuori(q[0], q[1])) < -0.15) continue;
        const [A, Z] = diSchiena(b, q).map((p) => V.pro(p));
        spina(c, b, A, Z);
      }
      // l'orlo tra aculei e pancia
      for (const d of [-1, 1]) strisce(V, CORPO, [[[[0.06, d * 2.0], [0.5, d * 2.02], [0.95, d * 1.98]], 5, [0.5, 0.5]]]).colora(c, mix(aculeo, "#2d211a", 0.35));
    },
    addosso(b, spalle) {
      const { V, CORPO, pn, w } = b;
      if (capo && !spalle)
        // le caviglie di legno, infilzate: di traverso, ognuna per conto suo
        for (const [u, a, an, l] of [[0.24, -0.9, 0.5, 30], [0.42, 0.7, -0.6, 27], [0.6, -0.55, -0.35, 29], [0.36, -1.5, 0.9, 25], [0.72, 1.1, 0.4, 26], [0.16, 0.3, 0.1, 28]]) {
          if (V.verso(CORPO.fuori(u, a)) < 0) continue;
          const q = V.pro(CORPO.pelle(u, a, 1.34));
          const s = V.s;
          const [dx, dy] = [Math.cos(an) * l * 0.5 * s, Math.sin(an) * l * 0.5 * s];
          pezzo(pn, new Forma().gusci([[q[0] - dx, q[1] - dy, 5.6 * s], [q[0] + dx, q[1] + dy, 3.4 * s]]), { base: "#c49a63", w: w * 0.85, ink: INK, luce: [1.6 * s, -2 * s] });
          pezzo(pn, new Forma().gusci([[q[0] - dx, q[1] - dy, 6.8 * s], [q[0] - dx * 0.86, q[1] - dy * 0.86, 6.8 * s]]), { base: "#a97f4c", w: w * 0.85, ink: INK, luce: [1.6 * s, -2 * s] });
        }
      if (posa.corda && spalle) {
        const giro: P[] = [[0.9, 0.5], [0.84, 1.6], [0.62, 2.6], [0.4, 3.6], [0.28, 4.6]];
        for (const [l, col] of [[13, INK], [9.5, "#c2a36c"]] as const) strisce(V, CORPO, [[giro, l, [1, 1]]]).colora(pn.c, col, col === INK ? w * 0.6 : 0.6);
        curva(giro, 5).forEach(([u, a]) => {
          if (V.verso(CORPO.fuori(u, a)) > 0) tratto(pn.c, [V.pro(CORPO.pelle(u + 0.02, a - 0.06, 1.03)), V.pro(CORPO.pelle(u - 0.02, a + 0.08, 1.03))], w * 0.7, "rgba(70,48,28,.7)", [0.4, 0.4]);
        });
      }
    },
    testa: {
      cranio: TESTA,
      larghe: 3,
      scala: 0.86,
      su: [[0, -12, 22], [0, -34, 14]],
      orecchio: (b, d, giu) => orecchioTondo(b, d, giu, [38, -20, 0, 12], mix(muso, "#7d5b40", 0.45), mix(muso, "#c98f78", 0.5)),
      sagoma(F, b) {
        for (const q of SULLA_TESTA) {
          const [A, Z] = diTesta(q).map(b.pro);
          F.poli(triangolo(A, Z, 5.6 * b.H.s));
        }
      },
      dipingi(c, b) {
        const { H, pro, vede } = b;
        c.fillStyle = aculeo;
        for (const q of SULLA_TESTA) {
          const [A, Z] = diTesta(q).map(pro);
          if (vede(Cranio.verso(q[0], q[1])) < -0.45) continue;
          c.beginPath();
          triangolo(A, Z, 13 * H.s).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
          c.fill();
        }
        if (vede([0, 0, 1]) < -0.2) {
          const q = b.h(0, -6, -8, 46);
          c.beginPath();
          c.arc(q[0], q[1], q[2], 0, 7);
          c.fill();
        }
        // la faccia: una maschera chiara che finisce a punta in fronte
        TESTA.sotto(H, [[0, 44], [14, 50], [34, 44], [56, 30], [76, 12], [92, -4], [104, -20]], 78).colora(c, muso);
        for (const q of SULLA_TESTA) {
          if (vede(Cranio.verso(q[0], q[1])) < -0.1) continue;
          const [A, Z] = diTesta(q).map(pro);
          spina(c, b, A, Z);
        }
        if (vede([0, 0, 1]) > 0) TESTA.righe(H, [[[[-62, 4], [-72, -8], [-70, -20]], 5], [[[62, 4], [72, -8], [70, -20]], 5]]).colora(c, mix(muso, "#8a6748", 0.6));
      },
      bocca: { y: 27, z: 66, l: 17 },
      naso: { y: 8, z: 74, r: 7.5, col: "#2b201b" },
      occhio: { x: 22, y: -7, z: 36, r: 12, a: 0.55, iride: "#7a5230", iride2: "#2c1b11", pup: 0.58, calma: capo ? 0.06 : 0.12 * d(), pelle: muso, irr: 0.98 },
      sopra(b) {
        if (capo) for (const d of [-1, 1]) if (b.vede([d * 0.5, 0, 0.8]) > 0.12) tratto(b.pn.c, [[d * 12, -25, 42], [d * 22, -29, 38], [d * 33, -24, 26]].map(b.pro), b.w * 2.4, INK, [0.6, 0.1]);
        for (const d of [-1, 1]) baffi(b, d, 11, 58, [[16, 10, 0.8], [19, 20, 1]], 34, "rgba(70,48,34,.6)");
      },
    },
  };
}

export const pupazzo: Pupazzo<PosaRiccio> = { id: "riccio", scala: 1.18, disegna: (pn: Penna, posto: Posto, posa: PosaRiccio) => tozzo(pn, posto, posa, razza(posa)) };
