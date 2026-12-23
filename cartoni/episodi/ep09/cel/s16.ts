// s16 · Tu sei partito (p.12): Sodo esce dal buio e resta in piedi. Il fuoco in mezzo ai due, anche dopo che si è seduto.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { FALCATA_BUFALO } from "../../../cel/cast/bufalo";
import { POSE } from "../../../cel/cast/rocco/moto";
import { EP09 } from "../copione";
import { gira, rocco, tempi, va, zara, zoccoli } from "./comune";
import { CAMPO } from "./s07";
import { sodo } from "./s14";

const T = tempi(EP09, "s16");
export const seduto = { ...POSE.seduto, yaw: 1, testaYaw: 0.95, testaPitch: 0.06, gx: 0.35, sorriso: -0.05, pena: 0.35 };
export const SODO = 3980;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const m = va(t, 1.2, T.su(0, "bordo") - 1.4, 1500);
  const siede = rampa(t, T.su(4, "si sedette") - 0.3, T.su(4, "si sedette") + 1.4);
  const sfoga = rampa(t, T.a(1), T.a(1) + 1.2);
  return [
    zara(i, CAMPO.zara, CAMPO.y + 10, { yaw: 1.1, testaYaw: 1.05, testaPitch: -0.04, gx: 0.4, orecchie: [0.1, 0.1], pup: 0.62 }),
    rocco(i, CAMPO.rocco, CAMPO.y, { ...seduto, pup: 0.56, gy: 0.05 }),
    sodo(i, SODO + 1500 - m.d, CAMPO.y - 30, {
      ...(m.vivo > 0 && m.d > 0 ? zoccoli(m, -1.15, FALCATA_BUFALO) : {}), yaw: -1.15, testaYaw: -1.05, testaPitch: 0.06 + 0.06 * sfoga, collo: lerp(0.05, -0.25, Math.max(siede, 0.4 * sfoga)), accucciato: siede, gx: -0.35, pup: 0.5, sorriso: -0.15,
    }),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "aperto_campo",
  mondoDa: 400,
  tagli: [{ fino: T.a(0) + 0.1 }, { fino: T.a(1) + 0.4, primoPiano: false }, { fino: T.a(2) + 0.1, primoPiano: false }, { fino: T.a(3) + 0.35, fuoco: "figure", primoPiano: false }, { fino: 99 }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [4120, 910, 0.7], a: [3980, 920, 0.72], morbida: true },
    { da: [3720, 860, 1.15], a: [3700, 850, 1.2], morbida: true },
    { da: [3060, 920, 0.64], a: [3060, 920, 0.64] },
    { da: [2430, 900, 1.1], a: [2430, 895, 1.14], morbida: true },
    { da: [3060, 920, 0.64], a: [3060, 930, 0.67], morbida: true },
  ]), i.mondo),
  attori,
}, { vita: { rocco: 0.5, bufalo: 0.6 } });
