// s01 · La casa di Rocco (p.1): dal nero dei monti si apre tutto il verde. Poi le righe. Poi lui, piccolo.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { EP09 } from "../copione";
import { gira, rocco, tempi, zara } from "./comune";

const T = tempi(EP09, "s01");
/** Di spalle: il muso va verso l'Aperto. */
const SPALLE = { yaw: 2.65, testaYaw: 2.6, testaPitch: 0.02 };

function attori(i: Istante): Attore[] {
  if (i.taglio.n === 1) return [];
  // nel terzo taglio sono più in là, sul bordo: la stessa roccia, vista da più indietro
  const [s, xr, xz, y] = i.taglio.n === 0 ? [0.9, 3770, 3115, 1420] : [0.52, 2740, 2440, 1290];
  return [
    zara(i, xz, y, { yaw: 1.05, testaYaw: i.taglio.n === 0 ? 0.55 : 1.1, testaPitch: -0.08, gx: i.taglio.n === 0 ? -0.25 : 0, gy: -0.15, orecchie: [0.25, 0.25], involto: 0 }, { scala: s }),
    rocco(i, xr, y + 10, { ...SPALLE, testaYaw: 2.6 - 0.25 * rampa(i.t, 2, 5) }, { scala: s }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "aperto",
  mondoDa: 10,
  cielo: 1,
  tagli: [{ fino: T.a(0) + 0.15 }, { fino: T.a(1) + 0.15, sfuma: 1.4, primoPiano: false }, { fino: 99, sfuma: 1.4 }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [2420, 900, 0.67], a: [2640, 875, 0.62], morbida: true },
    { da: [2540, 470, 1.42], a: [2690, 480, 1.34], morbida: true },
    { da: [2600, 940, 0.8], a: [2600, 875, 0.62], morbida: true },
  ]), i.mondo),
  velo: (i) => ({ colore: "#12100e", forza: 1 - rampa(i.t, 0.1, 2) }),
  attori,
}), { quanto: 0.6 });
