// s01 · La sera del rito (p.1): sul nero cantano le rane; poi le Coppelle pulite, e i due che aspettano.
import { ombraSotto } from "../../../cel/cast/rocco/moto";
import { camTra, perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { rampa } from "../../../cel/motore/numeri";
import { type Attore, ombra, pausa, roccoFermo, scena, zaraFerma } from "./comune";

const { b } = scena("s01");
const STACCO = pausa(b[0], b[1]);
const XZ = 1880;
const XR = 2560;
const Y = 1236;

export const regia: Regia = {
  luogo: "coppelle",
  fondale: "tramonto",
  cielo: 2,
  tagli: [{ fino: STACCO }, { fino: 99, sfuma: 1.2, primoPiano: false }],
  camera: (i) =>
    respiro(
      i.taglio.n
        ? camTra([2230, 960, 0.8], [2230, 960, 0.9], i.taglio.u, true)
        : perTaglio(i, [{ da: [2200, 890, 0.62], a: [2200, 985, 0.76], morbida: true }]),
      i.mondo,
    ),
  luce: () => LUCI.tramonto,
  meteo: () => ({ vento: 0.12, luccichii: 0.5, nebbia: 0.2 }),
  // il primo secondo e mezzo è nero: si sentono solo loro
  velo: (i) => (i.t < 4 ? { colore: "#07060a", forza: 1 - rampa(i.t, 1.4, 3.8) } : null),
  attori(i): Attore[] {
    // sotto i titoli non c'è ancora nessuno: solo le pietre pulite e il lago
    if (!i.taglio.n) return [];
    const [, gesto] = b;
    // guarda il posto della corda, poi su, verso di lui
    const su = rampa(i.t, gesto.a - 2.2, gesto.a - 1.2);
    return [
      { chi: "rocco", x: XR, y: Y, posa: { ...roccoFermo(i, -1, [5.2, 11.4, 15.3]), testaPitch: 0.22 - 0.05 * su, gx: -0.45, gy: 0.55, sorriso: 0.3, pena: 0.05 } },
      { chi: "zara", x: XZ, y: Y, posa: { ...zaraFerma(i, 1, [7.7, 12.6]), inPiedi: 0, coda: 0, yaw: 0.6, testaYaw: 0.45 + 0.15 * su, testaPitch: 0.16 - 0.34 * su, gy: 0.45 - 0.9 * su, sorriso: 0.2 + 0.25 * su } },
    ];
  },
  ombre: (i) => (!i.taglio.n ? [] : [...ombraSotto(XR, Y, -0.85), ombra(XZ, Y, 210, 0.55)]),
};
