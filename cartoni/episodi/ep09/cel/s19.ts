// s19 · Con qualcosa (p.15): Rocco lo dice in piedi, di fronte. Poi il buio si riprende Sodo, e resta il suo posto.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { FALCATA_BUFALO } from "../../../cel/cast/bufalo";
import { EP09 } from "../copione";
import { gira, rocco, siVolta, tempi, va, zoccoli } from "./comune";
import { CAMPO } from "./s07";
import { sodo } from "./s14";

const T = tempi(EP09, "s19");
const X = 3700;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const guarda = rampa(t, T.su(2, "guardò") - 0.3, T.su(2, "guardò") + 0.9) - rampa(t, T.a(2) - 0.5, T.a(2) + 0.3);
  const alza = rampa(t, T.su(3, "si alzò") - 0.4, T.su(3, "si alzò") + 1.2);
  const volta = rampa(t, T.su(3, "e tornò") - 0.4, T.su(3, "e tornò") + 0.9);
  const m = va(t, T.su(3, "e tornò") + 1.5, 6.4, 1750); // finisce di girarsi, poi i piedi arrivano, poi va
  return [
    ...(i.taglio.n === 0 ? [rocco(i, CAMPO.rocco, CAMPO.y, { yaw: 0.5, testaYaw: 0.55, testaPitch: 0.02, gx: 0.3, pena: 0.25, sorriso: lerp(-0.05, 0.12, rampa(t, T.da(1), T.a(1))), orecchie: [0.05, 0.05], pup: 0.55 })] : []),
    sodo(i, X + m.d + (i.taglio.n === 0 ? 260 : 0), CAMPO.y - 30, {
      ...(m.d > 0 ? zoccoli(m, 1.2, FALCATA_BUFALO) : siVolta(t, T.su(3, "e tornò") - 0.4, T.su(3, "e tornò") + 1.5)), accucciato: 1 - alza, yaw: lerp(-1.05, 1.2, volta), testaYaw: lerp(lerp(-0.95, 0.55, guarda), 1.15, volta), testaPitch: 0.1, collo: lerp(-0.1, -0.35, volta), gx: lerp(-0.3, 0.6, Math.max(guarda, volta)), gy: 0.1 * guarda, triste: 0.3,
    }),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "aperto_campo",
  mondoDa: 500,
  fondale: "notteLuna",
  tagli: [{ fino: T.a(1) + 0.4, fuoco: "figure", primoPiano: false }, { fino: T.a(2) + 0.15, primoPiano: false }, { fino: 99 }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [2380, 880, 0.9], a: [2330, 830, 1.12], morbida: true },
    { da: [3950, 1010, 0.92], a: [4020, 1020, 0.98], morbida: true },
    { da: [3950, 930, 0.7], a: [3850, 930, 0.7], morbida: true },
  ]), i.mondo),
  meteo: () => ({ vento: 0.2, piena: 0.85 }),
  attori,
}, { vita: { bufalo: 0.6 } });
