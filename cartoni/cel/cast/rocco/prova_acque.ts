// La prova delle pose per ep02-ep04: si siede, la barca, dorme in piedi, la corrente, il fango.
//   npm run cartone:cel -- --prova cartoni/cel/cast/rocco/prova_acque.ts [--foglio 24]
// La barca e il varco li portano altri: qui si guarda solo lui, davanti all'acqua della riva.
import type { Attore, Camera, Istante, Luce, OmbraATerra, Prova, Taglio } from "../../motore/contratti";
import { camTra } from "../../motore/camera";
import { LUCI } from "../../motore/luci";
import { batti, lerp, ondeggia, rampa } from "../../motore/numeri";
import { tra } from "../../prove/pose";
import { POSE, dorme, esce, fermo, nellAcqua, ombraSotto, saggia } from "./moto";
import type { PosaRocco } from "./posa";

const X = 2100;
const Y = 1240;
/** il largo, lontano dalle canne: qui la x e il pelo dell'acqua */
const LAGO = { x: 900, pelo: 985 };
interface Pezzo {
  dura: number;
  camera: (k: number) => Camera;
  luce: Luce;
  taglio?: Omit<Taglio, "fino">;
  /** sta nel lago invece che sulla riva */
  lago?: boolean;
  fa: (u: number) => PosaRocco;
}
const INTERO = { primoPiano: false } as const;
const fisso = (x: number, y: number, z: number) => () => ({ x, y, z });
const respira = (u: number) => Math.sin(u * 1.9);

const PEZZI: Pezzo[] = [
  // si siede, e si guarda attorno
  {
    dura: 6,
    taglio: INTERO,
    luce: LUCI.giorno,
    camera: fisso(X - 40, 880, 0.86),
    fa: (u) => {
      const giu = rampa(u, 0.7, 2);
      // il peso arriva a terra e rimbalza appena
      const posa = 0.05 * Math.exp(-4 * Math.max(0, u - 1.9)) * Math.sin(Math.max(0, u - 1.9) * 9);
      return { ...tra<PosaRocco>(fermo(u), POSE.seduto, giu), siede: giu - posa, testaPitch: 0.12 + 0.14 * Math.sin(giu * Math.PI), testaYaw: lerp(-0.7, -0.2, rampa(u, 3.4, 4.4)), resp: respira(u), chiuso: batti(u, [1, 3.5]) };
    },
  },
  // seduto di spalle: il silenzio di Rocco
  {
    dura: 6,
    taglio: INTERO,
    luce: LUCI.tramonto,
    camera: (k) => camTra([X, 880, 0.8], [X, 870, 0.86], k),
    fa: (u) => ({ ...fermo(u), siede: 1, yaw: 2.85, testaYaw: lerp(2.95, 2.45, rampa(u, 2.4, 3.8)), orecchie: [0.15 + 0.05 * ondeggia(u, 1), 0.15 + 0.3 * Math.sin(rampa(u, 1.2, 1.7) * Math.PI)] }),
  },
  // la trattativa con la barca: una zampa, giù, via; e ci riprova
  {
    dura: 6.4,
    taglio: INTERO,
    luce: LUCI.giorno,
    camera: fisso(X - 60, 900, 0.86),
    fa: (u) => {
      const s = saggia(u, u < 3.2 ? { da: 0.3, alto: 60, cede: 26 } : { da: 3.4, alto: 60, cede: 26 });
      const f = fermo(u, -1.1);
      return { ...f, ...s.posa, pena: 0.5 * s.peso, testaPitch: f.testaPitch! + s.posa.testaPitch!, chiuso: batti(u, [2.4]) };
    },
  },
  // seduto in mezzo, fermo come un sasso: muove solo gli occhi e la bocca
  {
    dura: 6,
    taglio: { fuoco: "figure", primoPiano: false },
    luce: LUCI.giorno,
    camera: fisso(X - 90, 800, 1.1),
    fa: (u) => ({ ...POSE.inBarca, gx: lerp(0, -0.7, rampa(u, 0.8, 1)) + lerp(0, 1.3, rampa(u, 2, 2.2)) - lerp(0, 0.6, rampa(u, 3.2, 3.4)), bocca: u > 3.6 && u < 4.9 ? Math.max(0, 0.3 + 0.35 * ondeggia(u * 5, 2)) : 0, chiuso: batti(u, [1.6, 5.3]) }),
  },
  // dorme in piedi
  { dura: 8, taglio: INTERO, luce: LUCI.notteTempesta, camera: (k) => camTra([X - 60, 880, 0.82], [X - 90, 860, 0.9], k), fa: (u) => dorme(u + 1, -1) },
  // di traverso nella corrente: l'acqua sale
  {
    dura: 8,
    lago: true,
    taglio: INTERO,
    luce: LUCI.notteTempesta,
    camera: (k) => camTra([LAGO.x - 40, 760, 0.86], [LAGO.x - 60, 770, 0.95], k),
    fa: (u) => {
      const onda = 0.8 + 0.2 * ondeggia(u * 1.4, 3);
      const piena = tra<PosaRocco>(POSE.traverso, POSE.sommerso, rampa(u, 4.6, 7));
      return { ...piena, acqua: lerp(lerp(50, 165, rampa(u, 0.4, 3.6)), POSE.sommerso.acqua, rampa(u, 4.6, 7)) + 5 * ondeggia(u * 1.1, 5), corrente: onda, spinta: 0.35 + 0.4 * onda, resp: Math.sin(u * 1.5), chiuso: Math.max(0.25, batti(u, [2.1, 5.2])) };
    },
  },
  // diventato riva: apre gli occhi, e la riva lo restituisce un fianco alla volta
  {
    dura: 9,
    lago: true,
    taglio: INTERO,
    luce: LUCI.albaFredda,
    camera: fisso(LAGO.x - 50, 790, 0.9),
    fa: (u) => {
      const sveglio = rampa(u, 1.2, 2.2);
      const p = tra<PosaRocco>({ ...POSE.infangato, collo: 60, orecchie: [0.9, 0.9] }, POSE.infangato, sveglio);
      const e = esce(u, { da: 2.6, durata: 4.6, resta: 40 });
      return { ...p, ...e, testaPitch: e.testaPitch! + 0.26 * (1 - sveglio), resp: respira(u), chiuso: Math.max(1 - sveglio * 0.8, batti(u, [4.9, 7.6])), sorriso: lerp(0, 0.4, rampa(u, 7.4, 8.2)) };
    },
  },
];

const INIZI = PEZZI.map((_, i) => PEZZI.slice(0, i).reduce((a, p) => a + p.dura, 0));
const suo = (i: Istante, t: number) => PEZZI[i.taglio.n].fa(Math.max(0, t - INIZI[i.taglio.n]));

export const prova: Prova = {
  durata: PEZZI.reduce((a, p) => a + p.dura, 0),
  regia: {
    luogo: "soglia_riva",
    tagli: PEZZI.map((p, i) => ({ ...p.taglio, fino: i === PEZZI.length - 1 ? 999 : INIZI[i] + p.dura })),
    camera: (i) => PEZZI[i.taglio.n].camera(i.taglio.u),
    luce: (i) => PEZZI[i.taglio.n].luce,
    attori(i): Attore<PosaRocco>[] {
      const posa = suo(i, i.t);
      return [PEZZI[i.taglio.n].lago ? { chi: "rocco", x: LAGO.x, y: nellAcqua(LAGO.pelo, posa), posa } : { chi: "rocco", x: X, y: Y, posa }];
    },
    ombre: (i): OmbraATerra[] => (PEZZI[i.taglio.n].lago ? [] : ombraSotto(X, Y, suo(i, i.q).yaw)),
  },
};
