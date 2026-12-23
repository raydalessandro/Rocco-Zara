// La barca di Brénta: da sola a remi, poi coi remi tirati in barca, e carica con Zara a bordo.
//   npm run cartone:cel -- --prova cartoni/cel/inserti/barca/prova.ts --foglio 12
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti, rampa } from "../../motore/numeri";
import type { PosaBrenta } from "../../cast/brenta";
import type { PosaZara } from "../../cast/zara/posa";
import { barca } from "./bordo";

const qui = (t: number) => {
  const fermo = rampa(t, 7, 8.4);
  return barca({ x: 500 + 95 * Math.min(t, 7.6), y: 1060, t, fase: t / 2.4, fermo, carico: 0.4 });
};
export const prova: Prova = {
  durata: 10,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: 4, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => (i.taglio.n ? { x: 380 + 95 * Math.min(i.t, 7.6), y: 860, z: 1.4 } : { x: 960, y: 800, z: 0.95 }),
    luce: () => LUCI.giorno,
    attori(i): Attore[] {
      const b = qui(i.t);
      const br: PosaBrenta = { yaw: b.yaw, testaYaw: 1, ...b.voga(), chiuso: batti(i.t, [1.2, 4.9, 9]), sorriso: 0.6 };
      const z: PosaZara = { yaw: 0.9, testaYaw: 0.7, chiuso: batti(i.t, [2.2, 6]) };
      return [{ chi: "zara", ...b.posto(0.35), posa: z }, { chi: "brenta", ...b.poppa, posa: br }];
    },
    cose: (i) => [qui(i.t).dietro, qui(i.t).davanti],
  },
};
