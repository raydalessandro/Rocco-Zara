import type { Regia } from "../../../../../cartoni/cel/motore/contratti";
import { LUCI } from "../../../../../cartoni/cel/motore/luci";

export const regia: Regia = {
  luogo: "cortile",
  tagli: [{ fino: 2 }, { fino: 99 }],
  camera: (i) => ({ x: 1560, y: 950, z: i.t < 2 ? 0.9 : 1.2 }),
  luce: () => LUCI.tramonto,
  attori: (i) => [{ chi: "palla", x: 1560, y: 1190, posa: { yaw: 0.2, bocca: i.bocca("palla") } }],
};
