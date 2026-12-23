// s30 · Coda (p.17): l'inquadratura di s01, un'altra luce; e stavolta ci si allontana, finché l'argine c'è tutto.
import type { Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { FILM } from "./comune";

export const regia: Regia = {
  ...FILM("s30"),
  luogo: "argine_chiuso",
  mondoDa: 590,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([1270, 726, 0.88], [1620, 860, 0.64], i.t / i.durata, true), i.mondo),
  meteo: () => ({ vento: 0.12, nebbia: 0.45 }),
  attori: () => [],
};
