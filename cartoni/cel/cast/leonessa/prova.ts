// Il foglio della Leonessa e di Toraki: tutto intorno, i gesti, il passo.
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { type PosaFelino, passoFelino } from "./posa";

const POSE: PosaFelino[] = [
  { yaw: 0.5 },
  { yaw: -0.6 },
  { yaw: 3.14, testaYaw: 2.7 },
  { yaw: 1.35, inPiedi: 1, passo: 0.9 },
  { yaw: -1.35, inPiedi: 1, passo: 2.6 },
  { yaw: 0.4, inPiedi: 1 },
  { yaw: 1.1, zampaA: [-20, -210, 110], testaPitch: 0.1 },
  { yaw: 0.5, annoda: 1, giro: 2, testaPitch: 0.4, gy: 0.6 },
  { yaw: 0.4, bocca: 0.7 },
  { yaw: 0.4, triste: 1 },
  { yaw: 1.4, testaYaw: 1.4, testaPitch: -0.35 },
  { yaw: 2.6, inPiedi: 1, testaYaw: 2.2, passo: 1 },
];
export const prova: Prova = {
  durata: POSE.length + 4,
  regia: {
    luogo: "rive_basse",
    tagli: [{ fino: POSE.length, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => (i.t < POSE.length ? { x: 1200, y: 930, z: 1.05 } : { x: 1350, y: 900, z: 0.72 }),
    luce: () => LUCI.giorno,
    attori: (i) => {
      const p = (chi: string, x: number, posa: object): Attore => ({ chi, x, y: 1180, posa: posa as Attore["posa"] });
      if (i.t < POSE.length) return ["leonessa", "toraki"].map((chi, k) => p(chi, 820 + k * 780, POSE[Math.floor(i.t)]));
      if (i.t < POSE.length + 1) return [p("rocco", 300, { yaw: 0.6 }), p("leonessa", 1000, { yaw: -0.3 }), p("zara", 1450, { yaw: 0.3 }), p("toraki", 1900, { yaw: -0.3 }), p("tasso", 2350, { yaw: -0.4 })];
      const d = 130 * (i.t - POSE.length - 1);
      return ["leonessa", "toraki"].map((chi, k) => p(chi, 700 + k * 800 + d, { yaw: 1.3, inPiedi: 1, passo: passoFelino(k ? "toraki" : "leonessa", d) }));
    },
  },
};
