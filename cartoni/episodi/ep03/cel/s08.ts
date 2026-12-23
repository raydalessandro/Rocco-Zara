// s08 · Come passa la sera (p.6): gli stessi sassi. Passa Cervara, e non si sente niente. Poi resta solo l'acqua.
import { MASSI, PIANO } from "../../../cel/luoghi/rivalba";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { POMERIGGIO, cervara, diSasso, inBalzo, ombra } from "./comune";

const STRADA = [{ x: 1180, y: PIANO }, ...MASSI, { x: 5040, y: PIANO }, { x: 5420, y: PIANO }];
const salto = (i: Istante) => diSasso(i.t, STRADA, -0.7, 0.66, 0.12, 44);
function attori(i: Istante): Attore[] {
  const s = salto(i);
  return [cervara(i, s.x, s.y, { ...inBalzo(s, 1.25, 0.5), testaYaw: 1.15, testaPitch: -0.04, coda: 0.2 })];
}
export const regia: Regia = {
  luogo: "rivalba",
  fondale: "tardoPomeriggio",
  cielo: 3,
  mondoDa: 235,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([2900, 930, 0.66], [3420, 930, 0.7], i.taglio.u, true), i.mondo),
  luce: () => POMERIGGIO,
  meteo: () => ({ vento: 0.12, nebbia: 0.15, luccichii: 0.7 }),
  attori,
  ombre: (i) => {
    const s = salto(i);
    return s.fermo || s.su < 0.15 ? ombra(s.x, s.y, 180) : [];
  },
};
