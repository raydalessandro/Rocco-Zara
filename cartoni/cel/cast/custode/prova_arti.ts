// Il Custode da vicino, da sei lati: seduto, in piedi, col collo su, al passo.
//   npm run cartone:cel -- --prova cartoni/cel/cast/custode/prova_arti.ts --foglio 4
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import type { PosaCustode } from "./posa";

const POSE: PosaCustode[] = [{}, { seduto: 0, collo: 0.2 }, { collo: 1 }, { passo: 1.6, collo: 0.35 }];
const GIRI = [-1.4, -0.7, 0, 0.8, 1.57, 2.4, 3.14, 4];
export const prova: Prova = {
  durata: 4,
  regia: {
    luogo: "soglia",
    tagli: POSE.map((_, i) => ({ fino: i + 1, fuoco: "figure", primoPiano: false })),
    camera: () => ({ x: 1200, y: 960, z: 0.78 }),
    luce: () => LUCI.giorno,
    attori: (i): Attore[] => GIRI.map((yaw, k) => ({ chi: "custode", x: 1200 + ((k % 4) - 1.5) * 620, y: k < 4 ? 890 : 1310, posa: { yaw, testaYaw: yaw, ...POSE[i.taglio.n] } as Attore["posa"] })),
  },
};
