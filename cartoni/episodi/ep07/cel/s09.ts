// s09 · Il basto vuoto (p.6): il mulo grigio da solo a un bordo, la fila all'altro. Poi Rocco e Zara, che guardano dalla
// stessa parte: verso il vuoto.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, mulo, rocco, sta, tra } from "./comune";

function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) {
    const d = 110 * i.t;
    const guarda = da(i, "che guardava", -0.4, 1.1);
    return [
      ...[0, 1, 2].map((n) => mulo(i, n + 2, 2650 + n * 560 + d, 1300, d + n * 70, 1, { basto: 2 + (n % 2) })),
      mulo(i, 0, 1560, 1360, 0, 0, { yaw: 0.75, basto: 1, testaYaw: tra(0.9, 0.35, guarda), testaPitch: tra(0.15, -0.12, guarda), gx: tra(0.4, 0.55, guarda), gy: -0.3 * guarda, orecchie: [0.2 - 0.15 * guarda, 0.25 - 0.2 * guarda], triste: 0.3, passo: undefined }, { bocca: "" }),
    ];
  }
  const parla = da(i, "Questo argine", -0.2, 0.5);
  const cade = da(i, "Questo argine", 1.4, 0.9);
  const zv = da(i, "Lo so", -0.5, 0.6);
  return [
    rocco(i, 3080, 1360, { yaw: -0.9, testaYaw: tra(-0.95, -0.7, parla) - 0.2 * cade, testaPitch: 0.08 + 0.14 * cade, gx: tra(-0.7, -0.4, parla), gy: 0.35 * cade, sorriso: -0.2, pena: 0.35 + 0.3 * cade, orecchie: [0.1 + 0.25 * cade, 0.1 + 0.25 * cade] }),
    sta(i, "zara", 7, 2420, 1380, { yaw: -0.5, testaYaw: tra(-0.7, 0.5, zv), testaPitch: tra(-0.05, -0.24, zv), gx: tra(-0.5, 0.5, zv), gy: tra(-0.1, -0.5, zv), sorriso: 0.12 * zv, coda: 0.1 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s09"),
    luogo: "argine_via",
    mondoDa: 170,
    tagli: [{ fino: 6.96, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [2560, 900, 0.62], a: [2540, 910, 0.65], morbida: true },
          { da: [2560, 940, 0.92], a: [2580, 930, 0.98], morbida: true },
        ]),
        i.mondo,
      ),
    meteo: () => ({ vento: 0.2, nebbia: 0.2, piena: 0.22 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "esita", su: "argine—", dopo: 0.4 }, { chi: "zara", gesto: "tenerezza", su: "Lo so", dopo: 0.7 }] },
), { quanto: 0.6 });
