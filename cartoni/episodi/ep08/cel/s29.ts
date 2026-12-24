// s29 · Coda (p.19): i segni soli, nell'ultima luce. Ferma.
import type { Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { popola } from "../../../cel/vita";
import { FILM } from "./comune";

export const regia: Regia = popola({
  ...FILM("s29"),
  luogo: "pietre_incise_lastra",
  mondoDa: 610,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([2300, 960, 0.76], [2300, 950, 0.74], i.t / i.durata), i.mondo),
  meteo: () => ({ vento: 0.15 }),
  attori: () => [],
}, { quanto: 0.4 });
