// La marmotta: bruca, si rizza, fischia due volte, guarda a sud; poi il giro intorno.
//   npm run cartone:cel -- --prova cartoni/cel/cast/marmotta/prova.ts --foglio 16
import { camTra } from "../../motore/camera";
import type { Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti, clamp, rampa, scatto } from "../../motore/numeri";
import { aScatti } from "../cecca/gesti";
import type { PosaMarmotta } from "./posa";

/** Il fischio lungo: attacca netto, tiene, si spegne. */
const fischio = (t: number, a: number) => rampa(t, a, a + 0.12) * (1 - rampa(t, a + 0.95, a + 1.2));
const GIRO: PosaMarmotta[] = [{ yaw: 0 }, { yaw: -0.8, sorriso: 0.8 }, { yaw: 1.5, ritta: 0 }, { yaw: 3.14, testaYaw: 2.2 }];

export const prova: Prova = {
  durata: 12,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: 8, primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => (i.taglio.n ? { x: 1500, y: 1085, z: 2.6 } : camTra([1500, 1040, 1.7], [1510, 1070, 2.3], rampa(i.t, 1, 5), true)),
    luce: () => LUCI.giorno,
    attori(i) {
      const t = i.t;
      if (t >= 8) return [{ chi: "marmotta", x: 1500, y: 1200, posa: GIRO[Math.min(3, Math.floor(t - 8))] }];
      const f = fischio(t, 2.6) + fischio(t, 4.6);
      const testa = aScatti(t, [
        [0, { testaYaw: 1.1, testaPitch: 0.45 }],
        [1.05, { testaYaw: 1.0, testaPitch: -0.05, sorpresa: 1 }],
        [1.8, { testaYaw: 0.4, testaPitch: -0.05, sorpresa: 0.5 }],
        [2.4, { testaYaw: 0.85, testaPitch: 0 }],
        [6.2, { testaYaw: 1.25, testaPitch: -0.08, sorpresa: 0.8, gx: 0.3 }],
      ]);
      const mastica = t < 1 ? 0.2 * Math.max(0, Math.sin(t * 22)) : 0;
      const posa: PosaMarmotta = { yaw: 0.95, ritta: clamp(scatto(t, 1.15, 0.45), 0, 1.04), ...testa, bocca: mastica, fischio: f, chiuso: batti(t, [2.1, 6.9]), orecchie: [f * 0.6, f * 0.6], resp: Math.sin(t * 4), sorriso: -0.1 };
      return [{ chi: "marmotta", x: 1500, y: 1200, posa }];
    },
    ombre: () => [{ x: 1492, y: 1204, a: 92, b: 15, forza: 0.6 }],
  },
};
