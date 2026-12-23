// s15a · Quella notte (p.11): la tana. Rocco dorme, Zara no.
import { dorme } from "../../../cel/cast/rocco/moto";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { ombreDi, zara } from "./comune";

function attori(i: Istante): Attore[] {
  const v = rampa(i.t, 2.2, 3.3);
  return [
    { chi: "rocco", x: 1560, y: 1260, posa: Object.assign(dorme(i.mondo, 0.95), { fiato: 0 }), bordo: 0.95 },
    zara(i, 2660, 1250, { acquattata: 1, yaw: -0.6, testaYaw: lerp(-0.3, -0.7, v), testaPitch: 0.04 - 0.1 * v, gx: -0.35 * v, gy: -0.25 * v, pup: 0.66, chiuso: Math.max(0.02, batti(i.t, [1.7, 4.4])), orecchie: [0.05, 0.05] }),
  ];
}
export const regia: Regia = {
  luogo: "vespro_tana",
  fondale: "notteLuna",
  mondoDa: 500,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([2180, 900, 0.74], [2300, 910, 0.84], i.t / (i.durata + 1.5), true), i.mondo),
  luce: () => LUCI.notteLuna,
  meteo: () => ({ vento: 0.1, nebbia: 0.25 }),
  attori,
  ombre: (i) => ombreDi(attori(i)),
};
