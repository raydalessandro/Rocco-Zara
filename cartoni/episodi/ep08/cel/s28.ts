// s28 · Guardò il cielo (p.19): il Montanaro al centro, fermo, a guardare il cielo. I due aspettano ai bordi. A lungo. Poi
// si incammina.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, rocco, tra, uno, va, zara } from "./comune";

function attori(i: Istante): Attore[] {
  const giu = liscio(da(i, "All'alba si scende", -0.5, 0.6));
  const m = va(i.t, dice(i, "All'alba si scende") + 1.5, 7, 1500);
  const gira = liscio(da(i, "All'alba si scende", 1.2, 0.9));
  // lo seguono con gli occhi; poi si guardano
  const segue = Math.min(1, m.d / 700);
  const tra_loro = liscio(da(i, "di non rispondere", 0.2, 1));
  return [
    // più in là di Zara: le passa dietro
    uno(i, "montanaro", 1, 3300 - m.d, 1290, m.d, Math.max(m.vivo, 0.7 * Math.sin(Math.PI * gira)), { yaw: tra(-0.25, -1.25, gira), testaYaw: tra(-0.2, -1.1, gira), testaPitch: tra(-0.42, 0.04, giu), gy: tra(-0.7, 0, giu) }, { bocca: "montanaro", scala: 1 }),
    zara(i, 2480, 1410, { yaw: 0.7, testaYaw: tra(tra(0.8, 0.1, segue), 0.95, tra_loro), testaPitch: tra(-0.2, -0.1, segue), gx: 0.45, gy: -0.3, sorriso: 0.25 * tra_loro, pup: 0.56 }),
    rocco(i, 4040, 1400, { yaw: -0.85, testaYaw: tra(tra(-0.75, -1.1, segue), -0.95, tra_loro), testaPitch: 0.02, gx: tra(-0.3, 0.1, segue), sorriso: 0.05 + 0.3 * tra_loro }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s28"),
    luogo: "pietre_incise",
    mondoDa: 590,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra([3300, 900, 0.72], [3300, 900, 0.72], i.t / i.durata), i.mondo),
    meteo: () => ({ vento: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "dubbio", su: "Che era", dopo: 0.6, forza: 0.7 }] },
), { quanto: 0.4 });
