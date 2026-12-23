// Il foglio di Cècca: tutto intorno, le espressioni, le ali.
//   npm run cartone:cel -- --prova cartoni/cel/cast/cecca/prova.ts --foglio 16
import type { Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import type { PosaCecca } from "./posa";

/** Una al secondo: prima il giro, poi quello che sa fare. */
const POSE: PosaCecca[] = [
  { yaw: 0.8 },
  { yaw: 0 },
  { yaw: -0.8, tesoro: 1 },
  { yaw: 1.45, busto: 0.35, coda: 0.45 },
  { yaw: 2.5, testaYaw: 1.7 },
  { yaw: 3.14, testaYaw: 3.14, ventaglio: 0.5 },
  { yaw: 0.8, testaYaw: 0.5, testaRoll: 0.42, gy: 0.4, tesoro: 2 },
  { yaw: 0.8, testaYaw: 0.3, bocca: 0.8, furba: 0.3 },
  { yaw: 0.8, testaYaw: 0.55, furba: 1, testaPitch: 0.12 },
  { yaw: 0.8, testaYaw: 1.0, sorpresa: 1, pup: 0.85, cresta: 1, gy: 0.3 },
  { yaw: 0.8, testaYaw: 0.5, chiuso: 1, felice: 1 },
  { yaw: 0.9, busto: 0.5, giu: 0.8, coda: 0.7, testaPitch: 0.2, gy: 0.4 },
  { yaw: 1.2, busto: 1, ali: 1, colpo: 0.9, raccolte: 1, ventaglio: 0.8, coda: 0 },
  { yaw: 1.2, busto: 1, ali: 1, colpo: 0, raccolte: 1, ventaglio: 0.6, coda: 0, preda: 1 },
  { yaw: 1.2, busto: 1, ali: 1, colpo: -0.8, raccolte: 1, ventaglio: 0.4, coda: 0 },
  { yaw: 0.2, testaYaw: 0.1, busto: 0.5, ali: 1, colpo: 0.6, raccolte: 0.3, ventaglio: 1, coda: 0.4 },
];

export const prova: Prova = {
  durata: POSE.length,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: 99, fuoco: "figure", primoPiano: false }],
    camera: () => ({ x: 1300, y: 880, z: 2.3 }),
    luce: () => LUCI.giorno,
    attori: (i) => [{ chi: "cecca", x: 1300, y: 960, posa: POSE[Math.min(POSE.length - 1, Math.floor(i.t))] }],
  },
};
