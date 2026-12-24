// s12 · Serve storta (p.9): Zara bassa, il vuoto davanti a lei. Lo legge. La zampa si alza, passa oltre il bordo, e si
// ferma su di lui, che è già lì dietro.
import { VUOTO } from "../../../cel/luoghi/argine_chiave";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, rocco, tra, zara } from "./comune";

function attori(i: Istante): Attore[] {
  const legge = da(i, "lo leggeva", 0, 2.5);
  const su = liscio(da(i, "Serve storta", -0.7, 1.1));
  const cosi = da(i, "Storta così", -0.1, 0.8);
  const lui = liscio(da(i, "E non indicò", 0.1, 1.5));
  const sente = da(i, "Indicò lui", 0.5, 0.9);
  return [
    rocco(i, 3560, 1440, {
      yaw: -0.95, testaYaw: tra(-0.98, -0.72, lui), testaPitch: tra(0.12, 0.2, lui) - 0.1 * sente, gx: tra(-0.7, -0.35, lui), gy: tra(-0.1, 0.6, lui), sorriso: -0.05, pena: 0.35 + 0.35 * sente,
      orecchie: [0.15 - 0.1 * sente, 0.15 - 0.1 * sente], pup: 0.5 + 0.08 * sente,
    }),
    zara(i, tra(2560, 2600, su), 1430, {
      acquattata: 1 - su, yaw: tra(-0.75, 1.05, lui), testaYaw: tra(tra(-0.75, -0.6, su), 0.95, lui), testaPitch: tra(-0.32, -0.26, lui) - 0.05 * legge, testaRoll: tra(0.1 + 0.16 * legge, 0, lui) * (1 - 0.3 * cosi),
      gx: tra(-0.5, 0.6, lui), gy: -0.5, alza: 0.9 * su * (0.75 + 0.25 * lui), coda: 0.15 + 0.2 * su, pup: 0.55, sorriso: 0.15 * lui,
    }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s12"),
    luogo: "argine_chiave",
    mondoDa: 230,
    tagli: [{ fino: 4.97, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [VUOTO.x - 90, 940, 0.78], a: [VUOTO.x - 90, 960, 0.88], morbida: true },
          { da: [2860, 960, 0.74], a: [3040, 920, 0.84], morbida: true },
        ]),
        i.mondo,
      ),
    meteo: () => ({ vento: 0.15, nebbia: 0.12 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "capisce", su: "senza fretta", dopo: 0.4 }, { chi: "rocco", gesto: "dubbio", su: "Storta di traverso", dopo: 0.6, forza: 0.6 }] },
));
