// Il foglio del Giurato: tutto intorno, i gesti, il doppio passo.
//   npm run cartone:cel -- --prova cartoni/cel/cast/orso/prova.ts --foglio 16
import type { Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { type PosaOrso, SULLA_FASCIA } from "./index";
import { doppioPasso } from "./posa";

const POSE: PosaOrso[] = [
  { yaw: 0.5 },
  { yaw: 0 },
  { yaw: -0.7, fascia: 1 },
  { yaw: 1.4 },
  { yaw: 2.6, testaYaw: 2.4 },
  { yaw: 3.14, testaYaw: 3.14, fascia: 1 },
  { yaw: 0.4, fascia: 1, mani: SULLA_FASCIA, testaPitch: 0.2 },
  { yaw: 0.4, inMano: 1, mani: [null, [52, -120, 84]], testaPitch: 0.28, gy: 0.5 },
  { yaw: 0.5, bocca: 0.7 },
  { yaw: 0.5, triste: 1 },
  { yaw: 0.5, chiuso: 1 },
  { yaw: 0.8, ritta: 0 },
  { yaw: 1.4, ritta: 0, fascia: 1, passo: 1.2 },
  { yaw: 1.4, ritta: 0, fascia: 1, passo: 2.8 },
  { yaw: -0.4, ritta: 0, passo: 4.4 },
  { yaw: 2.7, testaYaw: 2.7, ritta: 0, passo: 5.6 },
];
export const prova: Prova = {
  durata: POSE.length + 8,
  regia: {
    luogo: "rive_basse",
    tagli: [{ fino: POSE.length, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => (i.t < POSE.length ? { x: 1200, y: 900, z: 1.25 } : { x: 1200, y: 960, z: 1.1 }),
    luce: () => LUCI.giorno,
    attori: (i) => {
      if (i.t < POSE.length) return [{ chi: "orso", x: 1200, y: 1240, posa: { resp: Math.sin(i.t * 2), ...POSE[Math.floor(i.t)] } }];
      const d = doppioPasso(i.t - POSE.length);
      return [{ chi: "orso", x: 700 + d.strada, y: 1180, posa: { yaw: 1.35, testaYaw: 1.2, ritta: 0, fascia: 1, passo: d.passo } as PosaOrso }];
    },
  },
};
