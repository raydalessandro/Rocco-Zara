// La folaga: nuota, si ferma, chiama due volte; poi il giro.
//   npm run cartone:cel -- --prova cartoni/cel/cast/folaga/prova.ts --foglio 9
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti, rampa } from "../../motore/numeri";
import type { PosaFolaga } from ".";

const verso = (t: number, a: number) => rampa(t, a, a + 0.1) * (1 - rampa(t, a + 0.28, a + 0.45));
export const prova: Prova = {
  durata: 9,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: 6, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: () => ({ x: 640, y: 1010, z: 2.4 }),
    luce: () => LUCI.albaFredda,
    fondale: "albaFredda",
    attori(i): Attore[] {
      const t = i.t;
      const s = 105 * Math.min(t, 2.4);
      const c = verso(t, 3.1) + verso(t, 4);
      const posa: PosaFolaga = t < 6 ? { yaw: 1.1, testaYaw: t < 2.6 ? 1.1 : 0.8, passo: t < 2.4 ? s / 9 + 0.01 : 0, chiama: c, chiuso: batti(t, [1, 5.2]) } : { yaw: (t - 6) * 2.1 };
      return [{ chi: "folaga", x: 380 + s, y: 1100, posa }];
    },
  },
};
