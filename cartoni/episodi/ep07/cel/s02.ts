// s02 · L'altra cosa (p.1): si scivola piano lungo le pietre, dietro a un suono piccolo, finché il filo d'acqua è al
// centro. Lì ci si ferma.
import type { Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { FILM } from "./comune";

export const regia: Regia = {
  ...FILM("s02"),
  luogo: "argine",
  mondoDa: 24,
  tagli: [{ fino: 7.46, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1600, 860, 1.15], a: [3040, 960, 1.15], morbida: true },
        { da: [3040, 960, 1.15], a: [3050, 1010, 1.42], morbida: true },
      ]),
      i.mondo,
    ),
  meteo: () => ({ vento: 0.12, nebbia: 0.35 }),
  attori: () => [],
};
