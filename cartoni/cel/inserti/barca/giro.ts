// La barca vista da tutte le direzioni, con Rocco, Zara e Brénta a bordo: dove lo scafo si buca o qualcuno spunta di fianco.
//   npm run cartone:cel -- --prova cartoni/cel/inserti/barca/giro.ts --foglio 18
import { POSE } from "../../cast/rocco/moto";
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { barca } from "./bordo";

const VERSI = [0.15, 0.4, 0.7, 1.0, 1.41, 1.73, 2.0, 2.3, 2.6, 2.8, 3.0, -0.3, -0.8, -1.41, -1.73, -2.0, -2.3, -2.8];
const qui = (t: number) => barca({ x: 960, y: 1060, t: 0, fase: 0.2, fermo: 1, carico: 1, yaw: VERSI[Math.min(VERSI.length - 1, Math.floor(t))] });

export const prova: Prova = {
  durata: VERSI.length,
  regia: {
    luogo: "soglia",
    tagli: VERSI.map((_, i) => ({ fino: i + 1, primoPiano: false })),
    camera: () => ({ x: 960, y: 800, z: 1 }),
    luce: () => LUCI.giorno,
    attori(i) {
      const b = qui(i.t);
      const verso = { yaw: b.yaw, testaYaw: b.yaw };
      const L: Attore[] = [
        { chi: "rocco", ...b.posto(0.2), posa: { ...POSE.inBarca, ...verso } },
        { chi: "zara", ...b.posto(-0.2), posa: verso },
        { chi: "brenta", ...b.poppa, posa: { ...verso, ...b.voga() } },
      ];
      // dal più lontano al più vicino: di spalle la prua è in fondo, di fronte è davanti
      return Math.cos(b.yaw) > 0 ? L.reverse() : L;
    },
    cose: (i) => [qui(i.t).dietro, qui(i.t).davanti],
  },
};
