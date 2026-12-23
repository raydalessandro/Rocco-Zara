// s15b · Vera due volte (p.11): fuori, piccola, sul sentiero. La luna in cielo e la luna nell'acqua.
import { sentiero } from "../../../cel/luoghi/rivalba_sentiero";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { alPasso, ombreDi, quando, va, zara } from "./comune";

function attori(i: Istante): Attore[] {
  const m = va(i.t, -1.5, 7.4, 760);
  const x = 3080 - m.d;
  // si ferma, e guarda la luna
  const su = rampa(i.t, quando(i.battute[0], "vera due"), quando(i.battute[0], "vera due") + 0.9);
  return [zara(i, x, sentiero(x) + 50, { ...alPasso(m, -1.15, 0.5), testaYaw: lerp(-1, -1.5, su), testaPitch: 0.06 - 0.22 * su, pup: 0.62 })];
}
export const regia: Regia = {
  luogo: "rivalba_sentiero",
  fondale: "notteLuna",
  mondoDa: 520,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([2420, 880, 0.63], [2400, 840, 0.72], i.t / (i.durata + 1), true), i.mondo),
  luce: () => LUCI.notteLuna,
  meteo: () => ({ vento: 0.12, nebbia: 0.3 }),
  attori,
  ombre: (i) => ombreDi(attori(i)),
};
