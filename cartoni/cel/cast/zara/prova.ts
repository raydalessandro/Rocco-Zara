// La prova di Zara: gira, guarda, prova ogni espressione. Si rifà dopo ogni ritocco al pupazzo:
//   npm run cartone:cel -- --prova cartoni/cel/cast/zara/prova.ts [--foglio 12]
import type { Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti } from "../../motore/numeri";
import { sfila } from "../../prove/pose";
import type { PosaZara } from "./posa";

/** Una ogni due secondi. */
const POSE: PosaZara[] = [
  { yaw: 0.66, testaYaw: 0.6 },
  { yaw: 0.1, testaYaw: 0.1, sorriso: 0.5 },
  { yaw: -0.7, testaYaw: -0.6 },
  { yaw: 0.66, testaYaw: 0.45, testaPitch: -0.25, sorriso: 0.2 },
  { yaw: 0.66, testaYaw: 0.45, sorpresa: 1, pup: 0.26, orecchie: [0.9, 0.9], sorriso: -0.6 },
  { yaw: 0.66, testaYaw: 0.45, rabbia: 0.8, gonfia: 1, coda: 1, testaPitch: -0.25 },
  { yaw: 0.66, testaYaw: 0.5, alza: 1, testaPitch: 0.1 },
  { yaw: 0.66, testaYaw: 0.45, felice: 1, sorriso: 0.9 },
];

export const prova: Prova = {
  durata: POSE.length * 2,
  regia: {
    luogo: "soglia",
    // prima tutta intera, poi il muso da vicino, e di nuovo intera per la zampa
    tagli: [{ fino: 6 }, { fino: 12, fuoco: "figure", primoPiano: false }, { fino: 14 }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => (i.taglio.n % 2 ? { x: 1240, y: 850, z: 1.7 } : { x: 1240, y: 900, z: 1.2 }),
    luce: () => LUCI.giorno,
    attori: (i) => [{ chi: "zara", x: 1200, y: 1190, posa: { ...sfila(POSE, i.t), chiuso: batti(i.t, [1.6, 5.2, 7.4]), resp: Math.sin(i.t * 2.3) } }],
    ombre: () => [{ x: 1200, y: 1202, a: 230, b: 34, forza: 0.6 }],
  },
};
