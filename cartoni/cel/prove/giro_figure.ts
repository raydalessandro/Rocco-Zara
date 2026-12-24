import type { Prova, Regia } from "../motore/contratti";
import { LUCI } from "../motore/luci";
import { TAU } from "../motore/numeri";
const regia: Regia = {
  luogo: "soglia",
  tagli: [{ fino: 99, fuoco: "figure", primoPiano: false }],
  camera: () => ({ x: 1500, y: 900, z: 1.05 }),
  luce: () => LUCI.giorno,
  attori: (i) => {
    const y = (i.t / 16) * TAU;
    return [
      { chi: "rocco", x: 1180, y: 1190, posa: { yaw: y, testaYaw: y, sorriso: 0.3 } },
      { chi: "zara", x: 1800, y: 1190, scala: 1.5, posa: { yaw: y, testaYaw: y, inPiedi: i.t % 2 < 1 ? 1 : 0, sorriso: 0.3 } },
    ];
  },
};
export const prova: Prova = { durata: 16, regia };
