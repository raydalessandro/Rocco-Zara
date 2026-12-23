// Le lontre qualunque: in acqua, ritte, a quattro zampe; il giro.
//   npm run cartone:cel -- --prova cartoni/cel/cast/lontra/prova.ts --foglio 12
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti } from "../../motore/numeri";
import type { PosaLontra } from "./posa";

const Y = 1190;
export const prova: Prova = {
  durata: 12,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: 4, primoPiano: false }, { fino: 8, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => [{ x: 620, y: 1000, z: 1.6 }, { x: 1200, y: 1000, z: 1.4 }, { x: 1200, y: 1020, z: 1.6 }][i.taglio.n],
    luce: () => LUCI.giorno,
    attori(i): Attore[] {
      const t = i.t;
      const l = (x: number, y: number, posa: PosaLontra): Attore => ({ chi: "lontra", x, y, posa });
      const ch = batti(t, [1.2, 5.5, 9]);
      if (i.taglio.n === 0) return [l(340 + 50 * t, 1040, { seme: 1, nuota: 1, yaw: 1.2, testaYaw: 0.9, chiuso: ch }), l(620, 1080, { seme: 2, nuota: 1, yaw: 0.3, testaYaw: 0.1 }), l(980 - 30 * t, 1110, { seme: 3, nuota: 1, yaw: -1.1, testaYaw: -0.7, sorriso: 0.6 })];
      if (i.taglio.n === 1) {
        const d = 130 * (t - 4);
        return [l(880 + d, Y - 20, { seme: 2, ritta: 0, yaw: 1.2, testaYaw: 1, passo: d / 12 + 0.01, chiuso: ch }), l(1560, Y, { seme: 4, yaw: -0.5, testaYaw: -0.7, chiuso: ch })];
      }
      return [l(1200, Y, { seme: 3, ritta: 0, yaw: (t - 8) * 1.57, testaYaw: (t - 8) * 1.57 })];
    },
  },
};
