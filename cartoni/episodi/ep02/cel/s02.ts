// s02 · Il lago tutto lì sotto (p.1): escono dal bosco, si fermano, e il quadro si apre.
import { cammina, fermo, ombraSotto } from "../../../cel/cast/rocco/moto";
import { camTra, respiro } from "../../../cel/motore/camera";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { clamp, liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { att, ciglia, luceLago, ombraDi, zaraVa } from "./vespro";

const TERRA = 1240;
const YAW = -1.15;
const lui = (i: Istante) => {
  const w = cammina(i.t, { da: -1.6, durata: 5.6, passi: 12, yaw: YAW });
  return { x: 3560 + w.dx, y: TERRA + 4, w };
};
const lei = (i: Istante) => {
  const w = zaraVa(i.t, -1.4, 4.6, 780, YAW);
  return { x: 2520 + w.dx, y: TERRA, w };
};

export const regia: Regia = popola(recita({
  luogo: "vespro",
  fondale: fondaleFilm("ep02", "s02"),
  peso: true,
  terreno: true,
  inerzia: true,
  cielo: 2,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([2440, 990, 1.0], [1920, 895, 0.65], liscio(clamp((i.t - 1.4) / (i.durata - 1.6)))), i.mondo),
  luce: (i) => luceLago(i, "s02"),
  meteo: () => ({ vento: 0.25, nebbia: 0.6, luccichii: 0.25 }),
  attori(i) {
    const r = lui(i);
    const z = lei(i);
    const f = fermo(i.mondo, YAW);
    // davanti all'acqua lei alza il muso, le orecchie avanti
    const vede = rampa(i.t, 3, 4.4);
    return [
      att("rocco", r, { ...f, ...r.w.posa, testaYaw: -1.1, testaPitch: 0.12 + r.w.posa.testaPitch! - 0.06 * vede, orecchie: [f.orecchie[0] + r.w.posa.orecchie![0], f.orecchie[1] + r.w.posa.orecchie![1]], chiuso: ciglia(i, "rocco", [2.6, 6.8]), sorriso: 0.1 + 0.2 * vede }, { scala: r.w.scala }),
      att("zara", z, { ...z.w.posa, testaYaw: -1.2 + 0.1 * vede, testaPitch: 0.05 - 0.17 * vede, collo: 0.5 * vede, gx: -0.4, gy: 0.1, pup: 0.52 + 0.1 * vede, resp: Math.sin(i.mondo * 2.2), chiuso: ciglia(i, "zara", [1.9, 5.7]), sorriso: 0.1 * vede }),
    ];
  },
  ombre: (i) => [...ombraSotto(lui(i).x, lui(i).y, YAW), ombraDi(lei(i).x, TERRA, 215)],
}));
