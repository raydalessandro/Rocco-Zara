// Il martin pescatore: posato, in volo, e il tuffo che buca il lago.
//   npm run cartone:cel -- --prova cartoni/cel/cast/martin/prova.ts --foglio 16
import { camTra } from "../../motore/camera";
import type { Istante, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti, clamp, lerp, rampa } from "../../motore/numeri";
import { battito } from "../cecca/ali";
import { aScatti } from "../cecca/gesti";
import type { PosaMartin } from "./posa";

const BUCO = 5.4;
const ACQUA = { x: 560, y: 1070 };

function lui(i: Istante): { x: number; y: number; posa: PosaMartin } | null {
  const t = i.t;
  if (t < 3) {
    const testa = aScatti(t, [[0, { testaYaw: 0.8 }], [0.8, { testaYaw: 0.2, testaRoll: 0.25, gy: 0.5 }], [1.7, { testaYaw: 1.2, testaPitch: 0.35, gy: 0.6 }]]);
    return { x: 900, y: 930, posa: { yaw: 0.8, ...testa, chiuso: batti(t, [1.35]), resp: Math.sin(t * 5) } };
  }
  if (t >= BUCO) return null;
  const u = (t - 3) / (BUCO - 3);
  const giu = rampa(u, 0.66, 0.78);
  const s = clamp((u - 0.7) / 0.3);
  const f = (t - 3) * 5;
  const su = lerp(880, 800, rampa(u, 0, 0.66));
  return { x: lerp(-40, 486, Math.min(1, u / 0.72)) + 74 * s, y: lerp(su, ACQUA.y + 40, s * s) - battito(f) * 5 * (1 - giu), posa: { yaw: 1.35, busto: 1, tuffo: giu, ali: 1, colpo: lerp(battito(f), 0.35, giu), raccolte: 1 } };
}

export const prova: Prova = {
  durata: 9,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: 3, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => (i.taglio.n ? camTra([620, 900, 1.5], [660, 960, 1.75], rampa(i.t, 3.2, 5.2), true) : { x: 930, y: 880, z: 4.2 }),
    luce: () => LUCI.giorno,
    attori: (i) => {
      const l = lui(i);
      return l ? [{ chi: "martin", ...l }] : [];
    },
    cose: (i) => [
      ...(i.taglio.n ? [] : [{ tipo: "posatoio", piano: "dietro" as const, dati: { x: 900, y: 930, lungo: 500, scala: 0.7 } }]),
      { tipo: "tuffo", dati: { ...ACQUA, u: i.q - BUCO } },
    ],
  },
};
