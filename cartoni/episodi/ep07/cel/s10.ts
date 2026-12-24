// s10 · Trema (p.7): la nocca sulla pietra madre, al centro, vicina. La camera sta ferma: trema la pietra, e la brina che
// viene giù. Poi lui toglie la zampa, e la zampa trema ancora.
import { colPunto, fermo } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import { VUOTO } from "../../../cel/luoghi/argine_chiave";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { FILM, da, rocco, tra } from "./comune";

const S = 1.7;
const TOCCA: PosaRocco = { zampaAlta: 2.7, avanti: 130, nocca: 1 };
const SU = colPunto({ x: VUOTO.x - 700, y: VUOTO.y + 40 }, { ...fermo(0, 1.2), ...TOCCA, resp: 0 }, "zampa", S);

function attori(i: Istante): Attore[] {
  const trema = da(i, "La sentì tremare", -0.2, 0.7);
  if (i.taglio.n === 0) {
    const arriva = liscio(da(i, "appoggiò una nocca", -0.5, 1.3));
    return [
      rocco(i, SU.x, SU.y, {
        ...fermo(i.mondo, 1.2), nocca: 1, zampaAlta: tra(1.3, 2.7, arriva), avanti: tra(60, 130, arriva), testaYaw: 1.02, testaPitch: 0.32, collo: 70, gx: 0.45, gy: 0.4, pena: 0.3 + 0.4 * trema,
        trema: 0.55 * trema, orecchie: [0.1 - 0.1 * trema, 0.15 - 0.15 * trema], pup: 0.52 - 0.08 * trema, sorriso: -0.1,
      }, { scala: S, appoggia: false }),
    ];
  }
  const giu = liscio(da(i, "facendo del suo meglio", -0.2, 1.4));
  return [
    rocco(i, 1980, 1440, {
      ...fermo(i.mondo, 0.95), nocca: 1, zampaAlta: tra(1.5, 0.75, giu), avanti: tra(90, 20, giu), testaYaw: tra(0.95, 0.75, giu), testaPitch: tra(0.05, 0.42, giu), collo: 30 * giu, gx: 0.3, gy: tra(0.1, 0.75, giu),
      pena: 0.7, trema: 0.7, sorriso: -0.25, orecchie: [0.35, 0.35],
    }, { scala: 1.1 }),
  ];
}
export const regia: Regia = recita({
  ...FILM("s10"),
  luogo: "argine_chiave",
  mondoDa: 190,
  tagli: [{ fino: 7.95, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [VUOTO.x - 700, 740, 0.95], a: [VUOTO.x - 700, 750, 1.06], morbida: true },
        { da: [2260, 900, 0.86], a: [2230, 910, 0.95], morbida: true },
      ]),
      i.mondo,
    ),
  meteo: () => ({ vento: 0.1, nebbia: 0.12 }),
  attori,
}, { vita: 0.6 });
