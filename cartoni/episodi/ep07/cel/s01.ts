// s01 · La schiena che dorme (p.1): il gelo si sente prima di vedersi. L'argine da un bordo all'altro, fermo. La breccia
// non si vede ancora.
import type { Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { popola } from "../../../cel/vita";
import { FILM } from "./comune";

export const regia: Regia = popola({
  ...FILM("s01"),
  luogo: "argine",
  mondoDa: 10,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([1230, 720, 0.86], [1270, 726, 0.88], i.t / i.durata), i.mondo),
  meteo: () => ({ vento: 0.15, nebbia: 0.55 }),
  attori: () => [],
}, { quanto: 0.4 });
