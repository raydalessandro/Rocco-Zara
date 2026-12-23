// Le rane: il coro, poi tacciono, poi riprendono; il giro; quanto sono piccole accanto a Zara.
//   npm run cartone:cel -- --prova cartoni/cel/cast/rana/prova.ts --foglio 12
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti } from "../../motore/numeri";
import { type PosaRana, coro } from ".";

export const prova: Prova = {
  durata: 12,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: 6, primoPiano: false }, { fino: 9, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => [{ x: 700, y: 1090, z: 2.6 }, { x: 1200, y: 1150, z: 4.5 }, { x: 1200, y: 960, z: 1.3 }][i.taglio.n],
    luce: () => LUCI.giorno,
    attori(i): Attore[] {
      const t = i.t;
      const r = (x: number, y: number, seme: number, p: PosaRana): Attore => {
        const posa: PosaRana = { seme, chiuso: batti(t, [1 + seme * 0.7]), ...coro(t, seme, t > 2.6 && t < 4 ? 0 : 1), ...p };
        return { chi: "rana", x, y, posa };
      };
      if (i.taglio.n === 0) return [r(520, 1080, 1, { yaw: 0.6, acqua: 1 }), r(690, 1110, 2, { yaw: 0.1, acqua: 1 }), r(850, 1085, 3, { yaw: -0.7, acqua: 1 })];
      if (i.taglio.n === 1) return [r(1200, 1190, 4, { yaw: (t - 6) * 2.1 })];
      return [{ chi: "zara", x: 1100, y: 1190, posa: { yaw: 0.7 } }, r(1330, 1190, 1, { yaw: -0.6 }), r(1430, 1200, 5, { yaw: -0.2 })];
    },
  },
};
