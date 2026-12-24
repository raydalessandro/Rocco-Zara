// s16 · La girò verso (p.12): la stessa inquadratura di s13. Il rumore si fa lontano. Lui non si gira: ci si avvicina piano,
// finché ci sono il muso, il riflesso, e il corno per intero.
import { fermo } from "../../../cel/cast/rocco/moto";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, tra } from "./comune";
import { SPECCHIO, alloSpecchio } from "./specchio";

function attori(i: Istante): Attore[] {
  // la testa comincia a girarsi, come sempre. E torna
  const tenta = liscio(da(i, "E stavolta", -0.9, 0.9)) * (1 - liscio(da(i, "non girò", -0.1, 1.2)));
  const guarda = liscio(da(i, "Guardò il suo corno", -0.9, 2.4));
  const capisce = da(i, "esattamente", 0.2, 1.2);
  return [
    alloSpecchio(i, SPECCHIO.x, {
      ...fermo(i.mondo, -1.15), testaYaw: tra(-1.02, -0.35, tenta), testaPitch: tra(0.2, 0.42, guarda) - 0.1 * capisce, collo: 24 - 24 * guarda, abbassa: 0.96 * guarda,
      gx: tra(-0.2, 0.35, tenta) - 0.25 * guarda, gy: 0.3 + 0.55 * guarda - 0.15 * capisce, pena: 0.7 - 0.45 * capisce, sorriso: tra(-0.25, 0.05, capisce), orecchie: [0.5 - 0.45 * capisce, 0.5 - 0.45 * capisce], pup: 0.48 + 0.12 * capisce,
    }, SPECCHIO.scala, 0.86),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s16"),
    luogo: "conca_gelata",
    mondoDa: 310,
    tagli: [{ fino: 6.33, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: SPECCHIO.quadro, a: [2620, 1270, 1.05], morbida: true },
          { da: [2620, 1270, 1.05], a: [2745, 1300, 2.3], morbida: true },
        ]),
        i.mondo,
      ),
    meteo: () => ({ vento: 0.05, nebbia: 0.2 }),
    attori,
  },
  { vita: 0.5, gesti: [{ chi: "rocco", gesto: "capisce", su: "esattamente", dopo: 0.3, dura: 2.4, forza: 0.5 }] },
), { quanto: 0.35 });
