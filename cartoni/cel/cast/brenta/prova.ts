// Brénta: annoda parlando, bada alla barca, si china; poi il giro intorno e la misura accanto agli altri.
//   npm run cartone:cel -- --prova cartoni/cel/cast/brenta/prova.ts --foglio 16
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti, lerp, rampa } from "../../motore/numeri";
import { RIPOSO, annoda, tocca, traMani } from "../lontra/gesti";
import type { PosaBrenta } from ".";

const Y = 1190;
const parla = (t: number, da: number, a: number) => (t > da && t < a ? 0.15 + 0.55 * Math.abs(Math.sin(t * 9) * Math.sin(t * 3.7)) : 0);

export const prova: Prova = {
  durata: 17,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: 5, fuoco: "figure", primoPiano: false }, { fino: 8.5, primoPiano: false }, { fino: 13, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => [{ x: 1210, y: 960, z: 2 }, { x: 1230, y: 960, z: 1.6 }, { x: 1200, y: 980, z: 1.7 }, { x: 1200, y: 830, z: 0.85 }][i.taglio.n],
    luce: () => LUCI.giorno,
    attori(i): Attore[] {
      const t = i.t;
      const posa = (p: PosaBrenta) => p;
      const base: PosaBrenta = { yaw: 0.55, sorriso: 0.5, resp: Math.sin(t * 2.3), chiuso: batti(t, [1.4, 3.6, 7.2, 14.6]) };
      if (i.taglio.n === 0) {
        const guarda = rampa(t, 1.6, 2.1) - rampa(t, 3.4, 3.9);
        return [{ chi: "brenta", x: 1200, y: Y, posa: { ...base, ...annoda(t), testaYaw: lerp(0.35, -0.25, guarda), testaRoll: 0.08 * guarda, bocca: parla(t, 2.1, 3.4), felice: 0 } }];
      }
      if (i.taglio.n === 1) {
        const u = rampa(t, 5.2, 5.8);
        const m = traMani(RIPOSO, [[-15, -112, 50], tocca(t, 6.5, [52, -78, 44])], u);
        const sente = rampa(t, 7, 7.4);
        return [{ chi: "brenta", x: 1200, y: Y, posa: posa({ ...base, mani: m, china: 0.18 * u, testaYaw: lerp(0.4, 0.75, sente), testaRoll: 0.22 * sente, testaPitch: 0.12, gx: 0.4 * sente, felice: rampa(t, 7.8, 8.1), chiuso: rampa(t, 7.8, 8) }) }];
      }
      if (i.taglio.n === 2) {
        const a = ((t - 8.5) / 4.5) * Math.PI * 2;
        return [{ chi: "brenta", x: 1200, y: Y, posa: { ...base, yaw: a, testaYaw: a } }];
      }
      return [
        { chi: "rocco", x: 860, y: Y - 20, posa: { yaw: 0.6 } },
        { chi: "zara", x: 1330, y: Y, posa: { yaw: 0.3 } },
        { chi: "brenta", x: 1640, y: Y, posa: { ...base, ...annoda(t), yaw: -0.5 } },
      ];
    },
    ombre: (i) => [{ x: 1200, y: Y + 6, a: 130, b: 22, forza: i.t < 13 ? 0.6 : 0 }],
  },
};
