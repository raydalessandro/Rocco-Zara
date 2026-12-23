// Le linci delle rive: sette manti, il cenno; la piccola che fissa e la madre col mezzo cenno; il fratellino e la cesta.
//   npm run cartone:cel -- --prova cartoni/cel/cast/lince/prova.ts --foglio 9
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti, rampa } from "../../motore/numeri";
import { type PosaLince, passoLince } from "./posa";

const Y = 1190;
/** Il cenno delle rive: la testa scende e torna. `fin` < 1 = si ferma a metà strada. */
const cenno = (t: number, a: number, fin = 1) => fin * (rampa(t, a, a + 0.35) - rampa(t, a + 0.6, a + 1.05));
export const prova: Prova = {
  durata: 15,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: 5, primoPiano: false }, { fino: 10, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => (i.taglio.n ? { x: 1200, y: 960, z: 1.45 } : { x: 1200, y: 830, z: 0.84 }),
    luce: () => LUCI.giorno,
    attori(i): Attore[] {
      const t = i.t;
      if (i.taglio.n === 0)
        return [1, 2, 3, 4, 5, 6].map((seme, k): Attore => {
          const posa: PosaLince = { seme, yaw: k < 3 ? 0.5 : -0.5, inPiedi: k % 2, testaYaw: k < 3 ? 0.4 : -0.4, testaPitch: 0.3 * cenno(t, 1 + k * 0.45), chiuso: batti(t, [0.6 + k * 0.3, 3.5 + k * 0.2]), resp: Math.sin(t * 2 + k) };
          return { chi: "lince", x: 300 + k * 365, y: Y + (k % 2 ? 0 : 26), posa };
        });
      if (i.taglio.n === 2) {
        // ep04: la piccola che trema col fratellino; la staffetta con la cesta
        const p: PosaLince = { seme: 8, piccola: 1, inPiedi: 1, yaw: 0.6, testaYaw: 0.5, porta: "cucciolo", trema: 1 - rampa(t, 12.5, 13.2), orecchie: [0.6, 0.6], sorpresa: 0.5, chiuso: batti(t, [11.4]) };
        const d = 150 * (t - 10);
        const g: PosaLince = { seme: 4, inPiedi: 1, yaw: 1, testaYaw: 0.85, passo: passoLince(d) + 0.01, porta: "cesta", chiuso: batti(t, [12]) };
        return [{ chi: "lince", x: 780 + d * 0.84, y: Y - 30, posa: g }, { chi: "lince", x: 1560, y: Y + 10, scala: 0.6, posa: p }];
      }
      const u = rampa(t, 8.2, 8.7);
      const piccola: PosaLince = { seme: 8, piccola: 1, yaw: 0.5 - 0.9 * u, testaYaw: 0.45 - 1.3 * u, testaRoll: 0.14 * (rampa(t, 6, 6.4) - u), sorpresa: 0.6 * (1 - u), pup: 0.6, chiuso: batti(t, [5.9, 7.1]) };
      const madre: PosaLince = { seme: 9, inPiedi: 1, yaw: 0.7, testaYaw: 0.75, testaPitch: 0.26 * cenno(t, 7.2, 0.6), chiuso: batti(t, [6.5]) };
      return [{ chi: "lince", x: 940, y: Y - 20, posa: madre }, { chi: "lince", x: 1390, y: Y, scala: 0.6, posa: piccola }];
    },
  },
};
