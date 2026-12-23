// s10 · La matta (p.10): lei chiude il quadro come un muro: da una parte il falco, dall'altra i due, stretti, senza respirare.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { RAMI } from "../../../cel/luoghi/anguicorte_mercato";
import { EP10 } from "../copione";
import { POSTI, gira, guardia, rocco, tempi, uccello, zara, zolla } from "./comune";

const T = tempi(EP10, "s10");
const [XA, YA] = RAMI[2];
function attori(i: Istante): Attore[] {
  const { t } = i;
  const alza = rampa(t, T.a(1), T.a(1) + 0.5);
  const via = rampa(t, T.a(2) + 0.1, T.a(2) + 0.9);
  const fuori = rampa(t, T.su(4, "salvò") - 0.2, T.su(4, "salvò") + 1);
  return [
    // dietro di lei: premuti contro il fianco, fermi
    rocco(i, 4240, 1300, { yaw: -1.05, testaYaw: -0.9, testaPitch: 0.3, collo: 26, gx: lerp(-0.6, -0.2, fuori), gy: lerp(-0.1, 0.3, fuori), pup: lerp(0.38, 0.56, fuori), pena: 0.6, sorriso: lerp(-0.25, 0.05, fuori), orecchie: [0.7 - 0.4 * fuori, 0.7 - 0.4 * fuori], resp: 1.4 * fuori }),
    zara(i, 3890, 1400, { acquattata: 0.6 * (1 - 0.6 * fuori), yaw: -0.7, testaYaw: -0.5, testaPitch: 0.02, gx: -0.4, gy: -0.3, pup: 0.76, orecchie: [0.8 - 0.4 * fuori, 0.8 - 0.4 * fuori], sorriso: lerp(-0.25, 0.1, fuori), resp: 1.4 * fuori }),
    zolla(i, POSTI.zolla, 1330, { yaw: -0.95, testaYaw: -0.8, testaPitch: 0.3, collo: -0.3, chiuso: 0.5 - 0.3 * fuori, gx: lerp(-0.2, 0.5, fuori), gy: 0.5, orecchie: [0.1, 0.1] }),
    guardia(i, 1960, 1390, 1, { yaw: 0.95, testaYaw: lerp(0.9, -0.5, rampa(t, T.da(1) - 0.3, T.da(1) + 0.3)), testaPitch: -0.1 }, { voce: "guardia" }),
    uccello(i, "artiglio", XA, YA, { yaw: 0.85, testaYaw: 0.75 - 0.5 * via, testaPitch: 0.3 - 0.3 * alza, testaRoll: 0.16 * rampa(t, 0.4, 0.9) * (1 - alza), ali: 0.3, gy: 0.35, gx: 0.3, pup: lerp(0.36, 0.5, alza), stringe: 1 }),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "anguicorte_mercato",
  mondoDa: 216,
  tagli: [{ fino: T.a(0) + 0.2 }, { fino: T.a(2) + 0.2, fuoco: "figure", primoPiano: false }, { fino: T.a(3) + 0.2 }, { fino: 99, fuoco: "figure", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [2920, 880, 0.62], a: [2920, 880, 0.62] },
    { da: [1840, 800, 1.02], a: [1830, 790, 1.1], morbida: true },
    { da: [3000, 880, 0.62], a: [3060, 880, 0.65], morbida: true },
    { da: [3900, 960, 1], a: [3920, 970, 1.12], morbida: true },
  ]), i.mondo),
  meteo: () => ({ vento: 0.08, nebbia: 0.2 }),
  attori,
}, { vita: { rocco: 0.1, zara: 0.1, zolla: 0.2 } });
