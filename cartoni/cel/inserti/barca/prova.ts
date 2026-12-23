// La barca di Brénta: da sola a remi, poi coi remi tirati in barca, e carica con Zara a bordo.
//   npm run cartone:cel -- --prova cartoni/cel/inserti/barca/prova.ts --foglio 12
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti, lerp, rampa } from "../../motore/numeri";
import type { PosaBrenta } from "../../cast/brenta";
import type { PosaZara } from "../../cast/zara/posa";
import { barca } from "./bordo";

const qui = (t: number) => {
  const fermo = rampa(t, 7, 8.4);
  return barca({ x: 500 + 95 * Math.min(t, 7.6), y: 1060, t, fase: t / 2.4, fermo, carico: 0.4 });
};
const altra = (t: number) => barca({ x: 960, y: 1060, t, fase: t / 2.4, telo: 1, muove: 0.6, ...(t > 16 ? { yaw: 0.6 } : t > 13 ? { yaw: 2.6 } : {}) });
/** da 19″: se ne va di spalle fino a un puntino */
const via = (t: number) => barca({ x: 960, y: lerp(1060, 905, rampa(t, 19, 25)), t, fase: t / 2.4, yaw: 2.6, scala: Math.pow(0.12, rampa(t, 19, 25)) });
export const prova: Prova = {
  durata: 26,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: 4, primoPiano: false }, { fino: 10, primoPiano: false }, { fino: 13, primoPiano: false }, { fino: 16, primoPiano: false }, { fino: 19, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => (i.taglio.n > 1 ? { x: 960, y: 830, z: 1.1 } : i.taglio.n ? { x: 380 + 95 * Math.min(i.t, 7.6), y: 860, z: 1.4 } : { x: 960, y: 800, z: 0.95 }),
    luce: () => LUCI.giorno,
    attori(i): Attore[] {
      if (i.taglio.n > 1) {
        // col carico sotto il telo; poi di spalle, che va via; poi di fronte, che viene
        const b = i.taglio.n > 4 ? via(i.t) : altra(i.t);
        const posa: PosaBrenta = { yaw: b.yaw, testaYaw: b.yaw - (i.taglio.n === 2 ? 0.5 : 0), ...b.voga(), chiuso: batti(i.t, [11.5]) };
        // il filo di luce non rimpicciolisce: da lontano si spegne
        return [{ chi: "brenta", ...b.poppa, bordo: 0.9 * b.poppa.scala, posa }];
      }
      const b = qui(i.t);
      const br: PosaBrenta = { yaw: b.yaw, testaYaw: 1, ...b.voga(), chiuso: batti(i.t, [1.2, 4.9, 9]), sorriso: 0.6 };
      const z: PosaZara = { yaw: 0.9, testaYaw: 0.7, chiuso: batti(i.t, [2.2, 6]) };
      return [{ chi: "zara", ...b.posto(0.35), posa: z }, { chi: "brenta", ...b.poppa, posa: br }];
    },
    cose: (i) => i.taglio.n > 4 ? [via(i.t).dietro, via(i.t).davanti] : i.taglio.n > 1 ? [altra(i.t).dietro, altra(i.t).davanti] : [qui(i.t).dietro, qui(i.t).davanti],
  },
};
