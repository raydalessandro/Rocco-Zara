// La prova di Rocco: gira, guarda, prova ogni espressione. Si rifà dopo ogni ritocco al pupazzo:
//   npm run cartone:cel -- --prova cartoni/cel/cast/rocco/prova.ts [--foglio 12]
import type { Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti } from "../../motore/numeri";
import { sfila } from "../../prove/pose";
import type { PosaRocco } from "./posa";

/** Una ogni due secondi. */
const POSE: PosaRocco[] = [
  { yaw: -0.85, testaYaw: -0.75 },
  { yaw: -0.3, testaYaw: -0.24, sorriso: 0.6 },
  { yaw: 0.6, testaYaw: 0.5 },
  { yaw: -0.85, testaYaw: -0.55, pena: 1, orecchie: [0.8, 0.8], pup: 0.34, sorriso: -0.6 },
  { yaw: -0.85, testaYaw: -0.55, pena: 1, orecchie: [0.6, 0.6], gy: 0.8, testaPitch: 0.3, sorriso: -0.4 },
  { yaw: -0.85, testaYaw: -0.55, bocca: 0.8, sorriso: 0.5 },
  { yaw: -0.85, testaYaw: -0.55, zampaAlta: 1, testaPitch: 0.15 },
  { yaw: -0.85, testaYaw: -0.55, felice: 1, sorriso: 1 },
];

export const prova: Prova = {
  durata: POSE.length * 2,
  regia: {
    luogo: "soglia",
    // prima tutto intero, poi il muso da vicino, e di nuovo intero per la zampa
    tagli: [{ fino: 6 }, { fino: 12, fuoco: "figure", primoPiano: false }, { fino: 14 }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => (i.taglio.n % 2 ? { x: 1560, y: 640, z: 1.5 } : { x: 1640, y: 800, z: 0.85 }),
    luce: () => LUCI.giorno,
    attori: (i) => [{ chi: "rocco", x: 1700, y: 1190, posa: { ...sfila(POSE, i.t), chiuso: batti(i.t, [1.6, 5.2, 11.4]), resp: Math.sin(i.t * 1.9) } }],
    ombre: () => [{ x: 1700, y: 1206, a: 420, b: 52, forza: 0.6 }],
  },
};
