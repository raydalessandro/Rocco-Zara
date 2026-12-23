// s11b · Il riflesso (p.8): l'acqua ferma, e nell'acqua lei. Un po' meno sfumata di ieri. Non abbastanza.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { quando, zara } from "./comune";

function attori(i: Istante): Attore[] {
  const no = quando(i.battute[0], "Non abbastanza");
  const giu = rampa(i.t, no - 0.2, no + 0.9);
  // per un momento sembra quasi fermo; poi l'acqua lo riprende
  const quasi = rampa(i.t, 1.5, no - 0.6) - giu;
  return [zara(i, 1800, 1500, { yaw: 0.15, testaYaw: 0.1, testaPitch: 0.05 + 0.08 * giu, gy: 0.3 * giu, pup: 0.56, chiuso: batti(i.t, [2.6, no + 1.3]), orecchie: [0.2 + 0.25 * giu, 0.2 + 0.25 * giu] }, { riflesso: { solo: true, forza: 0.85, sfuma: lerp(0.62, 0.42, quasi), onda: lerp(0.45, 0.25, quasi) } })];
}
export const regia: Regia = {
  luogo: "vespro_specchio",
  fondale: "tramonto",
  cielo: 5,
  mondoDa: 318,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([1800, 1040, 1.0], [1800, 1050, 1.18], i.taglio.u, true), i.mondo),
  luce: () => LUCI.tramonto,
  meteo: () => ({ vento: 0.08, nebbia: 0.1 }),
  attori,
};
