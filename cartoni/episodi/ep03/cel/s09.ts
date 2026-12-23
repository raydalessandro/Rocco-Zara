// s09 · Un camoscio (p.7): quattro tocchi, un soffio, dall'altra parte. Le due si voltano quando è già passato.
import { balzi } from "../../../cel/cast/camoscio";
import { MASSI, PIANO } from "../../../cel/luoghi/rivalba";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { POMERIGGIO, cervara, ombreDi, quando, zara } from "./comune";

const TOCCHI = [[700, 1120], ...[0, 2, 4, 6].map((k) => [MASSI[k].x, MASSI[k].y]), [5700, 1000]];
function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) {
    const b = balzi(i.t, TOCCHI, 1.7, 0.62, 190);
    return b ? [{ chi: "camoscio", ...b }] : [];
  }
  // tutte e due verso i sassi; il soffio è già di là
  const s = quando(i.battute[1], "un soffio") + 0.35;
  const [z, c] = [rampa(i.t, s, s + 0.35), rampa(i.t, s + 0.18, s + 0.6)];
  return [
    zara(i, 5080, PIANO, { yaw: -0.5, testaYaw: lerp(-0.8, 0.85, z), testaPitch: -0.03, sorpresa: 0.5 * z, pup: lerp(0.45, 0.6, z), gx: lerp(-0.4, 0.5, z), orecchie: [-0.05, -0.05] }),
    cervara(i, 5520, PIANO, { yaw: -0.55, testaYaw: lerp(-0.75, 0.75, c), testaPitch: -0.03, sorpresa: 0.4 * c, gx: lerp(-0.4, 0.5, c), sorriso: 0 }),
  ];
}
export const regia: Regia = {
  luogo: "rivalba",
  fondale: "tardoPomeriggio",
  cielo: 3,
  mondoDa: 250,
  tagli: [{ fino: 5.35, primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [3150, 860, 0.62], a: [3150, 860, 0.64] }, { da: [5250, 850, 1.05], a: [5250, 840, 1.14], morbida: true }]), i.mondo),
  luce: () => POMERIGGIO,
  meteo: () => ({ vento: 0.15, nebbia: 0.12, luccichii: 0.7 }),
  attori,
  ombre: (i) => (i.taglio.n ? ombreDi(attori(i)) : []),
};
