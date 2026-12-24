// s29 · Non girò la testa (p.17): il contrario esatto di s04. Lui di fronte, al centro, il corno intero in piena luce.
// Zara accanto. Fermi.
import { POSE, fermo } from "../../../cel/cast/rocco/moto";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, rocco, tra, zara } from "./comune";

const X = 1500;
function attori(i: Istante): Attore[] {
  // un filo soltanto, verso il lato di sempre; e resta
  const pensa = da(i, "non girò la testa", -0.7, 0.6) * (1 - da(i, "non girò la testa", 0.1, 1.1));
  const resta = liscio(da(i, "non girò la testa", 0.6, 1.8));
  return [
    rocco(i, X, 1420, {
      ...fermo(i.mondo, -0.32), ...POSE.avvolto, yaw: -0.32, testaYaw: tra(-0.26, -0.16, resta) + 0.16 * pensa, testaPitch: tra(0.1, -0.02, resta) + 0.05 * pensa, gx: 0.12 * pensa, gy: -0.08, sorriso: tra(0.05, 0.42, resta), pena: tra(0.35, 0.05, resta),
      orecchie: [0.2 - 0.18 * resta, 0.2 - 0.18 * resta], pup: 0.55, chiuso: 0,
    }),
    zara(i, X - 560, 1440, { yaw: 0.35, testaYaw: tra(0.1, 0.55, resta), testaPitch: tra(-0.1, -0.22, resta), gx: tra(0, 0.45, resta), gy: tra(0, -0.4, resta), sorriso: 0.15 + 0.3 * resta, pup: 0.56 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s29"),
    luogo: "argine_chiuso",
    mondoDa: 570,
    tagli: [{ fino: 99, primoPiano: false, fuoco: "figure" }],
    camera: (i) => respiro(camTra([X - 140, 920, 0.92], [X - 110, 890, 1.02], i.t / i.durata, true), i.mondo),
    meteo: () => ({ vento: 0.12, nebbia: 0.15 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "tenerezza", su: "non girò la testa", dopo: 1.9 }] },
));
