// s13 · Il posto già pronto (p.9): Cervara sul suo masso, Zara un gradino sotto. La frase imparata, la domanda; e lei che per
// la prima volta non risponde subito.
import { ALTO, MASSI } from "../../../cel/luoghi/rivalba";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { MATTINO, cervara, ombreDi, quando, zara } from "./comune";

const SOTTO = MASSI[2];
function attori(i: Istante): Attore[] {
  const { t } = i;
  const [, qui, come, cosa, posto, guardo] = i.battute;
  // la domanda le fa girare la testa; poi il mento scende, e resta lì
  const v = rampa(t, come.a - 0.1, come.a + 0.55);
  const colta = rampa(t, posto.a, posto.a + 0.6);
  const cede = rampa(t, quando(guardo, "non rispose") - 0.2, quando(guardo, "non rispose") + 1);
  const fiera = rampa(t, qui.da - 0.3, qui.da + 0.3) * (1 - v);
  const chiede = rampa(t, posto.da - 0.3, posto.da + 0.5);
  return [
    zara(i, SOTTO.x, SOTTO.y, { yaw: 0.55, testaYaw: 0.7, testaPitch: -0.14, gx: 0.45, gy: -0.45, testaRoll: -0.07 * chiede, sorriso: 0.1, pup: lerp(0.5, 0.58, chiede) }),
    cervara(i, ALTO.x, ALTO.y, {
      yaw: -0.4,
      testaYaw: lerp(0.25, -0.65, v),
      testaPitch: lerp(-0.12 - 0.05 * fiera, 0.12, v) + 0.03 * cede,
      gx: lerp(0.2, -0.4, v) + 0.35 * cede,
      gy: lerp(-0.1, 0.45, v),
      sorriso: lerp(0.2, -0.1, colta),
      pup: lerp(0.45, 0.58, colta),
      orecchie: [0.18 * colta, 0.18 * colta],
    }),
  ];
}
export const regia: Regia = {
  luogo: "rivalba",
  fondale: "albaLavata",
  cielo: 2,
  mondoDa: 400,
  tagli: [{ fino: 7.1, primoPiano: false }, { fino: 9.1, fuoco: "figure", primoPiano: false }, { fino: 11.1, fuoco: "figure", primoPiano: false }, { fino: 14.7, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [2920, 860, 0.8], a: [2930, 830, 1.0], morbida: true },
        { da: [SOTTO.x + 60, SOTTO.y - 380, 1.55], a: [SOTTO.x + 60, SOTTO.y - 385, 1.62] },
        { da: [ALTO.x - 60, ALTO.y - 400, 1.5], a: [ALTO.x - 60, ALTO.y - 405, 1.56] },
        { da: [SOTTO.x, SOTTO.y - 385, 1.62], a: [SOTTO.x, SOTTO.y - 395, 1.78], morbida: true },
        { da: [ALTO.x - 50, ALTO.y - 400, 1.5], a: [ALTO.x - 40, ALTO.y - 420, 1.85], morbida: true },
      ]),
      i.mondo,
    ),
  luce: () => MATTINO,
  meteo: () => ({ vento: 0.12, nebbia: 0.35, luccichii: 0.4 }),
  attori,
  ombre: (i) => ombreDi(attori(i)),
};
