// s04 · Il cenno (p.2): camminano ad altezza di Zara; una lince abbassa appena la testa, e la rialza.
import { cammina, fermo, ombraSotto } from "../../../cel/cast/rocco/moto";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { att, cenno, ciglia, linceSta, luceLago, ombraDi, quando, zaraVa } from "./vespro";

const YAW = 1.1;
const Y = 1272;
const LINCE = 3140;
const PRIMA = 2720;
const lui = (i: Istante) => {
  const w = cammina(i.t, { da: -1.2, durata: 9.6, passi: 20, yaw: YAW });
  return { x: 760 + w.dx, w };
};
const lei = (i: Istante) => {
  const w = zaraVa(i.t, -1.2, 9.6, 1180, YAW);
  return { x: 1500 + w.dx, w };
};

export const regia: Regia = popola(recita({
  luogo: "vespro_riva",
  fondale: fondaleFilm("ep02", "s04"),
  peso: true,
  terreno: true,
  inerzia: true,
  cielo: 1,
  tagli: [{ fino: 3.55, primoPiano: false }, { fino: 5.55, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
  camera(i) {
    const z = lei(i).x;
    const c = respiro(perTaglio(i, [{ da: [-20, 1050, 1.0], a: [140, 1050, 1.06] }, { da: [LINCE - 60, 1000, 1.5], a: [LINCE - 60, 1000, 1.58] }, { da: [30, 1060, 1.75], a: [50, 1050, 1.85] }]), i.mondo);
    return i.taglio.n === 1 ? c : { ...c, x: c.x + z };
  },
  luce: (i) => luceLago(i, "s04"),
  meteo: () => ({ vento: 0.25, nebbia: 0.3, luccichii: 0.3 }),
  attori(i) {
    const r = lui(i);
    const z = lei(i);
    const f = fermo(i.mondo, YAW);
    const c = cenno(i.t, quando(i, "Ricevettero") + 0.15, 1.5);
    // lei lo vede: lo sguardo di lato, le orecchie su, e un mezzo sorriso
    const visto = rampa(i.t, 5.5, 6.1);
    const gente = [
      // la prima sta più in là: nessuna finisce dietro il muso di Zara, né tra lei e Rocco
      ...(i.taglio.n === 0 ? [att("lince", { x: PRIMA, y: 1240 }, { ...linceSta(i, 3, [2]), yaw: -0.5, testaYaw: -0.6 })] : []),
      att("lince", { x: LINCE, y: 1268 }, { ...linceSta(i, 4, [3.7, 6.8]), yaw: -0.75, testaYaw: -0.75, testaPitch: 0.36 * c, gx: -0.3, gy: -0.25 * c, chiuso: 0.35 * c }),
    ];
    if (i.taglio.n === 1) return gente;
    return [
      ...gente,
      att("rocco", { x: r.x, y: Y - 14 }, { ...f, ...r.w.posa, testaYaw: 0.95, testaPitch: 0.14 + r.w.posa.testaPitch!, orecchie: [f.orecchie[0] + r.w.posa.orecchie![0], f.orecchie[1] + r.w.posa.orecchie![1]], chiuso: ciglia(i, "rocco", [2.4]) }, { scala: r.w.scala }),
      att("zara", { x: z.x, y: Y + 16 }, { ...z.w.posa, testaYaw: lerp(1.0, 0.7, visto), testaPitch: -0.06, gx: 0.5, gy: -0.2, sorriso: 0.25 * visto, pup: 0.55, resp: Math.sin(i.mondo * 2.4), chiuso: ciglia(i, "zara", [1.4, 6.5]) }),
    ];
  },
  ombre: (i) => (i.taglio.n === 1 ? [ombraDi(LINCE, 1268)] : [...ombraSotto(lui(i).x, Y - 14, YAW), ombraDi(lei(i).x, Y + 16, 215), ombraDi(LINCE, 1268), ...(i.taglio.n === 0 ? [ombraDi(PRIMA, 1240)] : [])]),
}));
