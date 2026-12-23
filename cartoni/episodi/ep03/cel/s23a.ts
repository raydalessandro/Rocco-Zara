// s23a · La pietra non disse niente (p.15): la zampa di Zara da vicino, tra le lune. Si posa, e non suona.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { alPasso, ombra, va, zara } from "./comune";

const attori = (i: Istante): Attore[] => {
  const m = va(i.t, -1, i.durata + 4, 330);
  return [zara(i, 1960 + m.d, 1300, { ...alPasso(m, 1.2, 1), involto: 0, testaPitch: 0.2, gy: 0.6 })];
};
export const regia: Regia = {
  luogo: "coppelle",
  fondale: "notteLuna",
  mondoDa: 712,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([2110, 1220, 2.7], [2250, 1225, 2.95], i.t / (i.durata + 2)), i.mondo),
  luce: () => LUCI.notteLuna,
  meteo: () => ({ vento: 0.06, nebbia: 0.15 }),
  attori,
  ombre: (i) => attori(i).flatMap((a) => ombra(a.x, a.y, 190)),
};
