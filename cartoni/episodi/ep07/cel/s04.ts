// s04 · La testa dal lato di sempre (p.2): il corno e il vuoto nello stesso quadro, la stessa forma, un palmo d'aria in
// mezzo. Poi la testa si gira, e il corno se ne va.
import { colPunto, fermo } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import { VUOTO } from "../../../cel/luoghi/argine_chiave";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, rocco, tra } from "./comune";

/** Qui le pietre sono ingrandite: lui di conserva, così il corno è grande come il suo vuoto. */
const S = 1.75;
const GUARDA: PosaRocco = { ...fermo(0, -1.2), testaYaw: -1.12, testaPitch: 0.06 };
const POSTO = colPunto({ x: VUOTO.x + 420, y: VUOTO.y + 20 }, GUARDA, "base", S);

function attori(i: Istante): Attore[] {
  const via = liscio(da(i, "girò la testa", 0.15, 1.5));
  return [
    rocco(i, POSTO.x, POSTO.y, {
      ...fermo(i.mondo, -1.2), testaYaw: tra(-1.12, 1.5, via), testaPitch: tra(0.06, 0.32, via), collo: 26 * via, gx: tra(-0.35, 0.6, via), gy: tra(0, 0.5, via),
      pena: 0.3 + 0.7 * via, sorriso: -0.1 - 0.3 * via, orecchie: [0.15 + 0.6 * via, 0.15 + 0.5 * via], pup: 0.5,
    }, { scala: S, appoggia: false }),
  ];
}
export const regia: Regia = popola(recita({
  ...FILM("s04"),
  luogo: "argine_chiave",
  mondoDa: 60,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([2990, 806, 0.7], [2960, 810, 0.67], i.t / i.durata, true), i.mondo),
  meteo: () => ({ vento: 0.15, nebbia: 0.15 }),
  attori,
}, { vita: 0.6 }), { quanto: 0.35 });
