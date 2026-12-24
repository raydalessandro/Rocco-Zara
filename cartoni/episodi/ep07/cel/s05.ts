// s05 · I danni col nome (p.3): la nocca passa sui segni, e la camera va con lei. Al segno senza nome si ferma.
import { colPunto, fermo } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import { MORSO, UNGHIATA } from "../../../cel/luoghi/argine_vecchio";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, rocco, tra } from "./comune";

const S = 1.45;
/** La zampa alta, piegata sulla nocca: il gesto della misura, contro la pietra. */
const TOCCA: PosaRocco = { zampaAlta: 2.7, avanti: 130, nocca: 1 };

function attori(i: Istante): Attore[] {
  const n = i.taglio.n;
  if (n < 2) {
    const segno = n ? UNGHIATA : MORSO;
    // scorre piano lungo il segno, da una parte all'altra
    const u = liscio(i.taglio.u);
    const posa: PosaRocco = { ...fermo(i.mondo, 1.2), ...TOCCA, testaYaw: 0.42, testaPitch: 0.2, collo: -10, gx: 0.8, gy: 0.35, sorriso: 0.1, pena: 0.3, orecchie: [0.15, 0.2] };
    const p = colPunto({ x: segno.x + tra(-330, -190, u), y: segno.y + 60 - 70 * u }, { ...fermo(0, 1.2), ...TOCCA, resp: 0 }, "zampa", S);
    return [rocco(i, p.x, p.y, posa, { scala: S, appoggia: false })];
  }
  // si ferma tra i due segni; ed è lì che ci pensa
  const giu = da(i, "Un segno senza nome", 0.3, 1.2);
  const pensa = liscio(da(i, "E a un danno", 0.4, 1.4));
  const resta = da(i, "che nome", 0.2, 0.8);
  return [
    rocco(i, 2560, 1430, {
      ...fermo(i.mondo, -0.95), zampaAlta: 0.5 * (1 - giu), nocca: 1 - giu, testaYaw: tra(-0.9, -1.25, pensa), testaPitch: tra(0.2, 0.05, pensa) + 0.1 * resta,
      gx: tra(-0.2, -0.75, pensa), gy: tra(0.3, -0.05, pensa), sorriso: -0.15 - 0.15 * resta, pena: 0.35 + 0.4 * pensa, orecchie: [0.2 + 0.3 * resta, 0.2 + 0.3 * resta], pup: tra(0.52, 0.45, resta),
    }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s05"),
    luogo: "argine_vecchio",
    mondoDa: 80,
    tagli: [{ fino: 6.4, primoPiano: false }, { fino: 10.22, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [MORSO.x - 150, 730, 0.95], a: [MORSO.x - 30, 730, 0.95], morbida: true },
          { da: [UNGHIATA.x - 150, 700, 0.95], a: [UNGHIATA.x - 30, 700, 0.95], morbida: true },
          { da: [2180, 860, 0.72], a: [2160, 850, 0.86], morbida: true },
        ]),
        i.mondo,
      ),
    meteo: () => ({ vento: 0.12, nebbia: 0.12 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "dubbio", su: "fa più paura", forza: 0.6 }] },
), { quanto: 0.6 });
