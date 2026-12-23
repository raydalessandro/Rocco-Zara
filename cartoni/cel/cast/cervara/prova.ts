// Cervara: seduta dritta, il ciuffo, il passo, seduta male; il giro; accanto agli altri.
//   npm run cartone:cel -- --prova cartoni/cel/cast/cervara/prova.ts --foglio 16
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti, lerp, rampa } from "../../motore/numeri";
import { passoLince } from "../lince/posa";
import type { PosaCervara } from ".";

const Y = 1190;
export const prova: Prova = {
  durata: 20,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: 5.5, fuoco: "figure", primoPiano: false }, { fino: 9, primoPiano: false }, { fino: 12, fuoco: "figure", primoPiano: false }, { fino: 16, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => [{ x: 1220, y: 890, z: 1.55 }, { x: 1230, y: 930, z: 1.2 }, { x: 1220, y: 900, z: 1.5 }, { x: 1200, y: 930, z: 1.2 }, { x: 1230, y: 830, z: 0.85 }][i.taglio.n],
    luce: () => LUCI.giorno,
    attori(i): Attore[] {
      const t = i.t;
      const base: PosaCervara = { yaw: 0.6, chiuso: batti(t, [0.9, 4.9, 10.3, 17.5]), resp: Math.sin(t * 2) };
      if (i.taglio.n === 0) {
        const z = rampa(t, 1.9, 2.5) - rampa(t, 3.7, 4.2);
        const liscia = z > 0.98 ? Math.sin((t - 2.5) * 8) * 0.05 : 0;
        const posa: PosaCervara = { ...base, testaYaw: lerp(0.5, 0.25, z), zampaAlCiuffo: z + liscia, ciuffi: [0.25 * (1 - rampa(t, 2.4, 3.6)), 0], bocca: t > 0.6 && t < 1.6 ? 0.35 * Math.abs(Math.sin(t * 8)) : 0 };
        return [{ chi: "cervara", x: 1200, y: Y, posa }];
      }
      if (i.taglio.n === 1) {
        const d = 175 * (t - 5.5);
        const posa: PosaCervara = { ...base, inPiedi: 1, yaw: 1.15, testaYaw: 1, passo: passoLince(d) + 0.01 };
        return [{ chi: "cervara", x: 940 + d * 0.91, y: Y, posa }];
      }
      if (i.taglio.n === 2) {
        const m = rampa(t, 9.4, 10.4);
        const posa: PosaCervara = { ...base, male: m, testaYaw: 0.35, ciuffi: [0.6 * m, 0.1], orecchie: [0.5 * m, 0.25 * m], gy: 0.4 * m, sorriso: 0.1 - 0.4 * m };
        return [{ chi: "cervara", x: 1200, y: Y, posa }];
      }
      if (i.taglio.n === 3) {
        const a = ((t - 12) / 4) * Math.PI * 2;
        const posa: PosaCervara = { ...base, inPiedi: 1, yaw: a, testaYaw: a };
        return [{ chi: "cervara", x: 1200, y: Y, posa }];
      }
      const piccola: PosaCervara = { yaw: -0.4, seme: 8, piccola: 1 };
      return [
        { chi: "rocco", x: 760, y: Y - 20, posa: { yaw: 0.6 } },
        { chi: "zara", x: 1190, y: Y, posa: { yaw: 0.3 } },
        { chi: "cervara", x: 1530, y: Y, posa: { ...base, yaw: -0.4 } },
        { chi: "lince", x: 1830, y: Y, scala: 0.6, posa: piccola },
      ];
    },
    ombre: (i) => (i.taglio.n === 0 || i.taglio.n === 2 ? [{ x: 1200, y: Y + 6, a: 190, b: 34, forza: 0.6 }] : []),
  },
};
