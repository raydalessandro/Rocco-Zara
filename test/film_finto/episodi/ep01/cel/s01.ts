import type { Regia } from "../../../../../cartoni/cel/motore/contratti";
import { LUCI } from "../../../../../cartoni/cel/motore/luci";
import { recita } from "../../../../../cartoni/cel/recitazione";
import { popola } from "../../../cel/vita";

export const regia: Regia = popola(recita({
  luogo: "cortile",
  tagli: [{ fino: 99 }],
  camera: (i) => ({ x: 1500, y: 900, z: 0.8 + i.t * 0.02 }),
  luce: () => LUCI.giorno,
  peso: true,
  inerzia: true,
  attori: (i) => [{ chi: "palla", x: 1200 + i.t * 90, y: 1190, posa: { yaw: 0.5, passo: i.t * 4 } }],
}));
