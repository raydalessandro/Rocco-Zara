// La prova della notte nella breccia (ep07): agganciato, la brina, il corno che slitta d'un dito, l'alba, le pelli.
//   npm run cartone:cel -- --prova cartoni/cel/cast/rocco/prova_breccia.ts [--foglio 20]
import type { Attore, Camera, Istante, Luce, Prova } from "../../motore/contratti";
import { camTra } from "../../motore/camera";
import { batti, lerp, ondeggia, rampa } from "../../motore/numeri";
import { BRECCIA, INCASTRO, TERRA } from "../../luoghi/argine";
import { LUCE_GELO, LUCE_TORCE } from "../../luoghi/forterocca/comune/fuochi";
import { tra } from "../../prove/pose";
import { POSE, colPunto, fermo, ombraSotto } from "./moto";
import type { PosaRocco } from "./posa";

const RIVA = 4250;
interface Pezzo {
  dura: number;
  camera: (k: number) => Camera;
  luce: Luce;
  piena: number;
  /** agganciato all'incastro (se no sta sulla riva) */
  morde?: (u: number) => { x: number; y: number };
  fa: (u: number) => PosaRocco;
}
/** Il corno slitta d'un dito, e poi rimorde. */
const slitta = (u: number) => {
  const via = rampa(u, 4.4, 4.62) - rampa(u, 6.4, 6.55);
  return { x: INCASTRO.x - 22 + 24 * via, y: INCASTRO.y + 12 + 6 * via };
};
/** Le zampe stanno nel fondo: l'acqua gli arriva dove passa la soglia della breccia. */
const ACQUA = (colPunto(INCASTRO, POSE.aggancia, "base").y - BRECCIA.soglia) / 1.65 + 14;
const PEZZI: Pezzo[] = [
  {
    dura: 8.5,
    camera: (k) => camTra([2940, 960, 0.72], [2840, 920, 0.92], k),
    luce: LUCE_TORCE,
    piena: 1,
    morde: slitta,
    fa: (u) => {
      const sforzo = rampa(u, 4.4, 4.6) - rampa(u, 6.4, 7.2);
      return { ...POSE.aggancia, brina: lerp(0.1, 0.7, rampa(u, 0, 8)), acqua: ACQUA + 4 * ondeggia(u * 1.2, 4), corrente: 0.8 + 0.2 * ondeggia(u * 1.5, 2), resp: Math.sin(u * 2.6), trema: 0.3 + 0.7 * sforzo, spinta: 0.6 + 0.3 * sforzo, chiuso: Math.max(0.3 + 0.55 * sforzo, batti(u, [2.4])) };
    },
  },
  // «Reggo—»: la brina sulle ciglia
  {
    dura: 6,
    camera: (k) => camTra([2800, 790, 1.7], [2790, 785, 1.85], k),
    luce: LUCE_TORCE,
    piena: 1,
    morde: () => ({ x: INCASTRO.x - 22, y: INCASTRO.y + 12 }),
    fa: (u) => ({ ...POSE.aggancia, brina: 1, trema: 0.5, acqua: ACQUA, corrente: 0.8, resp: Math.sin(u * 3.4), chiuso: Math.max(0.42, batti(u, [1.2, 4.6])), bocca: u > 2 && u < 3 ? Math.max(0, 0.45 * Math.sin((u - 2) * Math.PI * 2.2)) : 0, fiato: u > 2.9 ? Math.min(1, (u - 2.9) / 1.6) : 0 }),
  },
  // l'alba: lo hanno tirato fuori
  {
    dura: 7,
    camera: (k) => camTra([RIVA - 60, 900, 0.86], [RIVA - 90, 860, 1], k),
    luce: LUCE_GELO,
    piena: 0,
    fa: (u) => {
      const su = rampa(u, 3, 4.6);
      const p = tra<PosaRocco>({ ...POSE.assiderato, testaPitch: 0.42, collo: 50, chiuso: 0.75 }, POSE.assiderato, su);
      return { ...p, brina: 1, pietra: 1, fumo: 1, testaYaw: lerp(-0.95, -0.45, su), resp: Math.sin(u * 1.7) * 1.4, chiuso: Math.max(lerp(0.75, 0.1, su), batti(u, [5.6])) };
    },
  },
  // il mattino bianco: avvolto, e non gira la testa
  {
    dura: 7,
    camera: (k) => camTra([RIVA - 40, 900, 0.84], [RIVA - 60, 830, 1.12], k),
    luce: LUCE_GELO,
    piena: 0,
    fa: (u) => ({ ...fermo(u, -0.8), ...POSE.avvolto, testaYaw: lerp(-1.1, -0.25, rampa(u, 1.6, 3)), testaPitch: 0.13 + 0.012 * Math.sin(u * 1.9), resp: Math.sin(u * 1.9), vento: 0.25, chiuso: batti(u, [1.7, 4.9]) }),
  },
];
const INIZI = PEZZI.map((_, i) => PEZZI.slice(0, i).reduce((a, p) => a + p.dura, 0));
const da = (i: Istante, t: number) => Math.max(0, t - INIZI[i.taglio.n]);

export const prova: Prova = {
  durata: PEZZI.reduce((a, p) => a + p.dura, 0),
  regia: {
    luogo: "argine",
    tagli: PEZZI.map((p, i) => ({ primoPiano: false, fondale: p.luce === LUCE_TORCE ? ("notteLuna" as const) : ("albaLavata" as const), fino: i === PEZZI.length - 1 ? 999 : INIZI[i] + p.dura })),
    camera: (i) => PEZZI[i.taglio.n].camera(i.taglio.u),
    luce: (i) => PEZZI[i.taglio.n].luce,
    meteo: (i) => ({ vento: 0.3, piena: PEZZI[i.taglio.n].piena }),
    attori(i): Attore<PosaRocco>[] {
      const u = da(i, i.t);
      const p = PEZZI[i.taglio.n];
      const posa = p.fa(u);
      return [{ chi: "rocco", ...(p.morde ? colPunto(p.morde(u), { ...posa, trema: 0 }, "base") : { x: RIVA, y: TERRA }), posa }];
    },
    ombre: (i) => (PEZZI[i.taglio.n].morde ? [] : ombraSotto(RIVA, TERRA, PEZZI[i.taglio.n].fa(da(i, i.q)).yaw)),
  },
};
