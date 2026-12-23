// s27 · Trent'anni di lago (p.18): Brénta guarda il suo remo, ci morde. La scaglia chiara sulla pietra grigia.
import type { PosaLontra, Punto } from "../../../cel/cast/lontra/posa";
import { perTaglio, respiro, scossa } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { POSTI, Y, zara } from "./corte";
import { type Attore, ombra, pausa, quando, scena } from "./comune";

const { b } = scena("s27");
const [rito, stacca, legno, posa] = b;
const LEI = pausa(rito, stacca);
/** Il morso: qui parte la scheggia (e il suono). */
export const MORSO = quando(stacca, "una scaglia");
const DICE = pausa(stacca, legno);
const PIETRA_ = pausa(legno, posa) + 0.35;
const C = { x: 1500, y: 860 };
/** La lascia giù: il quadro stacca un attimo prima che tocchi. */
export const POGGIA = PIETRA_ + 0.2;

/** Il remo in piedi accanto a lei, stretto tra le zampe. */
const mani: [Punto, Punto] = [[-8, -150, 62], [16, -92, 60]];
const REMO: [Punto, Punto] = [[-10, -168, 62], [40, 0, 58]];

export const regia: Regia = {
  luogo: "coppelle",
  fondale: "albaLavata",
  cielo: 4,
  tagli: [{ fino: LEI, primoPiano: false }, { fino: DICE, primoPiano: false }, { fino: PIETRA_, fuoco: "terra", primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
  camera: (i) =>
    scossa(
      respiro(
        perTaglio(i, [
          { da: [2080, 1000, 1.2], a: [2090, 1000, 1.35], morbida: true },
          { da: [1540, 1010, 1.3], a: [1530, 1000, 1.6], morbida: true },
          { da: [1520, 990, 1.8], a: [1520, 985, 1.95], morbida: true },
          { da: [C.x, C.y + 170, 1.5], a: [C.x, C.y + 170, 1.75], morbida: true },
        ]),
        i.mondo,
      ),
      i.t,
      MORSO,
      4,
      0.3,
    ),
  luce: () => LUCI.albaLavata,
  meteo: () => ({ vento: 0.1, luccichii: 0.25 }),
  attori(i): Attore[] {
    const { t } = i;
    if (i.taglio.n === 3) return [];
    const parla = rampa(t, 0, rito.da + 0.1);
    const custode: Attore = { chi: "custode", x: POSTI.custode, y: Y + 26, posa: { yaw: 0.7, testaYaw: 0.55, collo: lerp(0.5, 0.8, parla), testaPitch: 0, seduto: 0, bocca: i.bocca("custode"), respiro: Math.sin(Math.PI * rampa(t, 0, rito.da)), chiuso: batti(t, [rito.a + 0.3]) } };
    if (i.taglio.n === 0) return [custode, zara(i)];
    // guarda il remo; ci arriva coi denti; uno strappo
    const giu = rampa(t, MORSO - 1.4, MORSO - 0.4) * (1 - rampa(t, MORSO + 0.1, MORSO + 0.8));
    const P: PosaLontra = {
      yaw: 0.6,
      testaYaw: lerp(0.55, 0.8, giu),
      testaPitch: lerp(0.28, 0.42, giu) - 0.3 * rampa(t, DICE - 0.6, DICE + 0.2),
      testaRoll: 0.25 * giu + 0.12 * Math.sin(t * 22) * rampa(t, MORSO - 0.35, MORSO - 0.1) * (1 - rampa(t, MORSO, MORSO + 0.1)),
      china: 0.22 * giu,
      mani,
      remi: [REMO, null],
      scheggia: rampa(t, MORSO, MORSO + 0.1),
      gy: 0.4 * (1 - rampa(t, DICE - 0.4, DICE)),
      sorriso: 0.25 * rampa(t, legno.da, legno.a),
      resp: Math.sin(i.mondo * 1.8),
      bocca: Math.max(i.bocca("brenta"), 0.5 * rampa(t, MORSO - 1, MORSO - 0.6) * (1 - rampa(t, MORSO - 0.4, MORSO - 0.3))),
      chiuso: Math.max(0.5 * giu, batti(t, [LEI + 1, legno.a + 0.3])),
    };
    return [{ chi: "brenta", x: POSTI.brenta, y: Y + 10, posa: P }];
  },
  ombre: (i) => (i.taglio.n === 3 ? [] : [ombra(POSTI.brenta, Y + 8, 120, 0.4), ombra(POSTI.custode, Y + 20, 230, 0.45)]),
  cose(i) {
    if (i.taglio.n < 3) return i.taglio.n ? [{ tipo: "schegge", dati: { x: POSTI.brenta + 70, y: 1000, u: i.q - MORSO } }] : [];
    const k = rampa(i.q, POGGIA - 0.12, POGGIA);
    return [
      { tipo: "pietra", piano: "dietro", dati: { ...C, acqua: 1, bagnata: 1 } },
      { tipo: "primo_nodo", dati: { x: C.x, y: C.y + 170 - 40 * (1 - k), corda: false } },
    ];
  },
};
