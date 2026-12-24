// s28 · Il dente del forestiero (p.17): l'uncino al centro, vicino; un cordoncino nuovo accanto. Ci si allontana, piano,
// finché si trova Rocco, lontano, nelle pelli.
import { POSE, fermo } from "../../../cel/cast/rocco/moto";
import { VUOTO } from "../../../cel/luoghi/argine_dente";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, rocco, sta, tra, zara } from "./comune";

function attori(i: Istante): Attore[] {
  // le dita del capocava arrivano al segno e si fermano lì
  const tocca = da(i, "perché il segno", -0.4, 1.4);
  const guarda = da(i, "il dente del forestiero", 0.2, 1.2);
  const mastro = sta(i, "capocava", 1, 2300, 1425, {
    yaw: 0.8, testaYaw: tra(0.7, 0.95, guarda), testaPitch: tra(-0.4, -0.12, guarda), gx: 0.35, gy: tra(-0.6, -0.1, guarda), mani: [[-16, -190, 40], [30, -214, 46]], opera: tocca, sorriso: 0.1, triste: 0.25,
  }, { scala: 1.5 });
  return [
    rocco(i, 3900, 1360, { ...fermo(i.mondo, -0.85), ...POSE.avvolto, testaYaw: tra(-0.35, -0.75, guarda), testaPitch: 0.12, chiuso: 0.1, sorriso: 0.15 }, { scala: 0.85 }),
    zara(i, 3470, 1380, { yaw: 0.4, testaYaw: tra(0.6, -0.6, guarda), testaPitch: -0.12, gx: tra(0.4, -0.4, guarda), sorriso: 0.2 }, { scala: 0.85 }),
    mastro,
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s28"),
    luogo: "argine_dente",
    mondoDa: 550,
    tagli: [{ fino: 6.74, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [VUOTO.x - 120, 800, 1.3], a: [VUOTO.x - 60, 850, 1.05], morbida: true }, { da: [VUOTO.x - 60, 850, 1.05], a: [2935, 890, 0.66], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.1, nebbia: 0.12 }),
    attori,
  },
  { gesti: [{ chi: "capocava", gesto: "tenerezza", su: "si poteva togliere", dopo: 0.4 }] },
), { quanto: 0.4 });
