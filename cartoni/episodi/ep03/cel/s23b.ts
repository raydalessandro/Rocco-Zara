// s23b · Una tigre, come la sera (p.15): i Massi sotto la luna, e Zara che li passa tutti. Non si sente niente.
import { MASSI, PIANO } from "../../../cel/luoghi/rivalba";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { diSasso, inBalzo, ombra, zara } from "./comune";

const STRADA = [{ x: 1180, y: PIANO }, ...MASSI, { x: 5040, y: PIANO }];
const salto = (i: Istante) => diSasso(i.t, STRADA, -0.9, 0.94, 0.28, 42);
function attori(i: Istante): Attore[] {
  const s = salto(i);
  return [zara(i, s.x, s.y, { ...inBalzo(s, 1.25, 0.5), testaYaw: 1.15, testaPitch: 0.02, coda: 0.25, pup: 0.62, involto: 0 })];
}
export const regia: Regia = {
  luogo: "rivalba",
  fondale: "notteLuna",
  mondoDa: 725,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([2450, 930, 0.66], [4200, 930, 0.7], i.t / (i.durata + 1), true), i.mondo),
  luce: () => LUCI.notteLuna,
  meteo: () => ({ vento: 0.06, nebbia: 0.25 }),
  attori,
  ombre: (i) => {
    const s = salto(i);
    return s.fermo || s.su < 0.15 ? ombra(s.x, s.y, 180) : [];
  },
};
