// Il camoscio: quattro tocchi e via; poi fermo, il giro; la misura accanto agli altri.
//   npm run cartone:cel -- --prova cartoni/cel/cast/camoscio/prova.ts --foglio 16
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti } from "../../motore/numeri";
import { type PosaCamoscio, balzi } from ".";

const Y = 1190;
const TOCCHI = [[-500, 1150], [330, 1130], [930, 1170], [1500, 1110], [2100, 1160], [3000, 1100]];
export const prova: Prova = {
  durata: 10,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: 3.6, primoPiano: false }, { fino: 7, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => [{ x: 1200, y: 830, z: 0.86 }, { x: 1200, y: 960, z: 1.3 }, { x: 1230, y: 830, z: 0.85 }][i.taglio.n],
    luce: () => LUCI.giorno,
    attori(i): Attore[] {
      const t = i.t;
      if (i.taglio.n === 0) {
        const b = balzi(t, TOCCHI, 0.3, 0.6, 150);
        return b ? [{ chi: "camoscio", ...b }] : [];
      }
      const a = (t - 3.6) * 1.85;
      const posa: PosaCamoscio = i.taglio.n === 1 ? { yaw: a, testaYaw: a } : { yaw: -0.7, testaYaw: -0.4, chiuso: batti(t, [8]) };
      if (i.taglio.n === 1) return [{ chi: "camoscio", x: 1200, y: Y, posa }];
      return [{ chi: "rocco", x: 760, y: Y - 20, posa: { yaw: 0.6 } }, { chi: "zara", x: 1250, y: Y, posa: { yaw: 0.3 } }, { chi: "camoscio", x: 1720, y: Y, posa }];
    },
  },
};
