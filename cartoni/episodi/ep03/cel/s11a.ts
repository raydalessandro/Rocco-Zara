// s11a · Cose fatte quasi bene (p.8): la sera, in fondo alle assi. Zara di spalle, piccola; poi da vicino.
import { MOLO } from "../../../cel/luoghi/rivalba_molo";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { batti, rampa } from "../../../cel/motore/numeri";
import { ombreDi, quando, zara } from "./comune";

export const POSTO = 2080;
function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) return [zara(i, POSTO, MOLO.y, { yaw: -2.75, testaYaw: -2.7, testaPitch: 0.1, orecchie: [0.2, 0.2] })];
  // guarda giù; un sospiro lungo su «quasi bene»
  const s = quando(i.battute[1], "quasi bene");
  const sospiro = rampa(i.t, s - 0.4, s + 0.5) - rampa(i.t, s + 0.5, s + 1.9);
  return [zara(i, POSTO, MOLO.y, { yaw: -0.75, testaYaw: -0.8, testaPitch: 0.08 - 0.06 * sospiro + 0.05 * rampa(i.t, s + 0.6, s + 2), resp: 2.2 * sospiro, gx: -0.2, gy: 0.55, pup: 0.55, chiuso: batti(i.t, [9.2, s + 0.7]), orecchie: [0.35, 0.35], sorriso: -0.12 })];
}
export const regia: Regia = {
  luogo: "rivalba_molo",
  fondale: "tramonto",
  cielo: 5,
  mondoDa: 300,
  tagli: [{ fino: 7.2, primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [2150, 860, 0.62], a: [2130, 900, 0.78], morbida: true }, { da: [2000, 880, 1.25], a: [2020, 860, 1.5], morbida: true }]), i.mondo),
  luce: () => LUCI.tramonto,
  meteo: () => ({ vento: 0.1, nebbia: 0.15, luccichii: 0.8 }),
  attori,
  ombre: (i) => ombreDi(attori(i)),
};
