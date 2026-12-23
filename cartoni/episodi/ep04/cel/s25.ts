// s25 · La custodia era vuota (p.17): il muso di Rèmolo solleva la corteccia. Dentro, solo il segno. I musi, uno a uno.
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { POSTI, Y, cervara, ombre, rocco, zara } from "./corte";
import { type Attore, pausa, quando, scena } from "./comune";

const { b } = scena("s25");
const [apre, vuota] = b;
export const SU = quando(apre, "aprì") - 0.2;
const DENTRO = pausa(apre, vuota) - 1.1;
const MUSI = vuota.a + 0.35;
/** La pietra da vicino, come nelle altre macro. */
const C = { x: 1500, y: 860 };
const CUSTODIA = { x: 2286, y: Y + 42 };

export const regia: Regia = {
  luogo: "coppelle",
  fondale: "albaLavata",
  cielo: 4,
  tagli: [{ fino: DENTRO, primoPiano: false }, { fino: MUSI, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [2240, 970, 0.86], a: [2200, 1000, 1.08], morbida: true },
        { da: [C.x, C.y - 40, 1.2], a: [C.x, C.y - 30, 1.42], morbida: true },
        // uno a uno: Cervara, Brénta, Rèmolo, Zara, Rocco
        { da: [1180, 965, 1.1], a: [2800, 930, 0.92], morbida: true },
      ]),
      i.mondo,
    ),
  luce: () => LUCI.albaLavata,
  meteo: () => ({ vento: 0.1, luccichii: 0.25 }),
  attori(i): Attore[] {
    if (i.taglio.n === 1) return [];
    const { t } = i;
    const giu = rampa(t, SU - 1.2, SU - 0.1);
    const alza = rampa(t, SU, SU + 2.2);
    const dopo = i.taglio.n === 2;
    const basso = dopo ? 0.3 : 0;
    const custode: Attore = { chi: "custode", x: POSTI.custode, y: Y + 26, posa: { yaw: 0.95, testaYaw: 1, collo: lerp(0.4, 0.72, giu), testaPitch: dopo ? 0.22 : lerp(0.05, 0.5, giu) - 0.62 * alza, seduto: 0, resp: Math.sin(i.mondo * 1.1), chiuso: dopo ? 0.25 : 0 } };
    const triste = (a: Attore): Attore => ({ ...a, posa: { ...a.posa, testaPitch: ((a.posa as { testaPitch?: number }).testaPitch ?? 0) + basso * 0.6, gy: 0.5, orecchie: dopo ? [0.35, 0.35] : a.posa.orecchie } });
    const brenta: Attore = { chi: "brenta", x: POSTI.brenta, y: Y + 10, posa: { yaw: 0.75, testaYaw: 0.8, testaPitch: 0.1 + basso * 0.4, sorpresa: dopo ? 0.5 : 0, resp: Math.sin(i.mondo * 2) } };
    return [triste(rocco(i)), triste(cervara(i)), brenta, custode, triste(zara(i))];
  },
  ombre: (i) => (i.taglio.n === 1 ? [] : ombre()),
  cose(i) {
    if (i.taglio.n === 1)
      return [
        { tipo: "pietra", piano: "dietro", dati: { ...C, acqua: 1, bagnata: 0.5 } },
        { tipo: "custodia", dati: { ...C, y: C.y + 110, apre: 1, alto: 0.62, scala: 1.5 } },
      ];
    return [{ tipo: "custodia", piano: "dietro", dati: { ...CUSTODIA, apre: i.taglio.n ? 1 : rampa(i.q, SU, SU + 2.2), alto: 0.3, scala: 0.7 } }];
  },
};
