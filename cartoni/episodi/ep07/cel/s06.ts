// s06 · Acqua di neve (p.4): la montagna e la neve per tre quarti, le squadre piccole in basso. Poi la breccia, vicina, e il
// filo d'acqua che si fa un po' più largo.
import { passoDi } from "../../../cel/cast/orso/posa";
import { FALCATA_FAGOTTO } from "../../../cel/cast/fagotto/index";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { FILM, mulo, sta } from "./comune";

/** Le squadre stanno lontane, sotto le pietre. */
const S = { scala: 0.52 };
function attori(i: Istante): Attore[] {
  if (i.taglio.n) return [];
  const d = 34 * i.t;
  const c = 42 * i.t;
  return [
    mulo(i, 2, 1500 + d, 1238, d / 0.52, 1, { seme: 2 }, S),
    mulo(i, 3, 1240 + d, 1238, (d + 60) / 0.52, 1, { seme: 3, basto: 2 }, S),
    sta(i, "giurato", 3, 2050, 1240, { yaw: 0.8, seme: 1, testaPitch: -0.2 }, S),
    sta(i, "capocava", 1, 2270, 1246, { yaw: 0.7, testaPitch: -0.3 }, S),
    sta(i, "riccio", 4, 3760 - c, 1250, { yaw: -1.3, ritta: 0, corda: 1, seme: 2, passo: passoDi(c / 0.52, 80) }, S),
    sta(i, "fagotto", 5, 3950 - c, 1250, { yaw: -1.3, ritta: 0, passo: passoDi(c / 0.52, FALCATA_FAGOTTO) }, S),
    sta(i, "stambecco", 6, 3640, 1238, { yaw: -0.7, seme: 2, testaPitch: -0.25 }, S),
  ];
}
export const regia: Regia = recita({
  ...FILM("s06"),
  luogo: "argine",
  mondoDa: 110,
  tagli: [{ fino: 7.94, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [2500, 660, 0.82], a: [2720, 690, 0.8], morbida: true },
        { da: [3060, 960, 1.3], a: [3060, 990, 1.5], morbida: true },
      ]),
      i.mondo,
    ),
  meteo: (i) => ({ vento: 0.3, nebbia: 0.25, piena: i.taglio.n ? 0.1 + 0.22 * rampa(i.taglio.u, 0.1, 0.9) : 0.1 }),
  attori,
});
