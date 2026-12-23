// Il Custode: respira, parla, allunga il collo a indicare; cammina; il giro; la misura accanto agli altri.
//   npm run cartone:cel -- --prova cartoni/cel/cast/custode/prova.ts --foglio 16
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti, lerp, rampa } from "../../motore/numeri";
import { type PosaCustode, passoCustode } from "./posa";

const Y = 1190;
export const prova: Prova = {
  durata: 18,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: 7, fuoco: "figure", primoPiano: false }, { fino: 11, primoPiano: false }, { fino: 15, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => [{ x: 1270, y: 960, z: 1.6 }, { x: 1240, y: 960, z: 1.4 }, { x: 1200, y: 960, z: 1.4 }, { x: 1230, y: 830, z: 0.85 }][i.taglio.n],
    luce: () => LUCI.giorno,
    attori(i): Attore[] {
      const t = i.t;
      const ch = batti(t, [1.3, 5.6, 16.4]);
      if (i.taglio.n === 0) {
        const r = rampa(t, 1.6, 2.3) - rampa(t, 2.5, 3);
        const ind = rampa(t, 4, 5.6);
        const posa: PosaCustode = { yaw: 0.75, testaYaw: lerp(0.35, 1.2, ind), collo: lerp(0.5, 1, ind) + 0.05 * r, testaPitch: 0.16 * ind, respiro: r, bocca: t > 2.8 && t < 3.8 ? 0.35 * Math.abs(Math.sin(t * 7)) : 0, chiuso: ch, gx: 0.5 * ind };
        return [{ chi: "custode", x: 1200, y: Y, posa }];
      }
      if (i.taglio.n === 1) {
        const d = 40 * (t - 7);
        const posa: PosaCustode = { yaw: 1.25, testaYaw: 1.1, collo: 0.35, passo: passoCustode(d) + 0.01, chiuso: ch };
        return [{ chi: "custode", x: 1100 + d, y: Y, posa }];
      }
      if (i.taglio.n === 2) {
        const a = ((t - 11) / 4) * Math.PI * 2;
        return [{ chi: "custode", x: 1200, y: Y, posa: { yaw: a, testaYaw: a } }];
      }
      return [
        { chi: "rocco", x: 860, y: Y - 20, posa: { yaw: 0.6 } },
        { chi: "zara", x: 1290, y: Y, posa: { yaw: 0.3 } },
        { chi: "custode", x: 1700, y: Y, posa: { yaw: -0.8, chiuso: ch } },
      ];
    },
    ombre: (i) => (i.taglio.n < 3 ? [{ x: 1200, y: Y + 4, a: 240, b: 34, forza: 0.6 }] : []),
  },
};
