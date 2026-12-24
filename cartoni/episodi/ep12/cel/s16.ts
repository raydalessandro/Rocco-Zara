// s16 · Resta tuo (p.15): Rocco nel taglio, a metà. Si ferma, si volta. Il Mastino guarda ancora dall'altra parte, e risponde al campo.
import { TAGLIO } from "../../../cel/luoghi/valico";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm } from "../../../film/colori";
import { lui, rocco, sole, vaETorna, zara } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s16");
const ROCCO = T.quando("Il tuo valico") - 0.4;
const DUE = T.quando("A viso aperto") - 0.5;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const volta = vaETorna(t, 0.6, 1.7, T.quando("Ed era") + 0.8, T.quando("Ed era") + 2);
  return [
    rocco(i, TAGLIO.x - 60, 1290, { yaw: 2.35, testaYaw: lerp(2.2, 1.05, volta), testaPitch: lerp(0.1, 0.02, volta), gx: 0.35 * volta, sorriso: 0.15, orecchie: [0.05, 0.05] }, { scala: 0.8 }),
    zara(i, TAGLIO.x - 370, 1300, { yaw: 2.2, inPiedi: 1, ampiezza: 0, testaYaw: lerp(2.2, 1.3, vaETorna(t, 1.2, 2, DUE + 2, DUE + 3)), testaPitch: -0.05, coda: 0.1 }, { scala: 0.8 }),
    ...(i.taglio.n === 1 ? [] : [lui(i, TAGLIO.x + 610, 1430, { yaw: 0.75, testaYaw: 0.85, testaPitch: 0.02 })]),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "valico",
    fondale: fondaleFilm("ep12", "s16"),
    cielo: 5,
    mondoDa: 1120,
    peso: true,
    terreno: true,
    tagli: [{ fino: ROCCO + 0.02, primoPiano: false }, { fino: DUE, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [5600, 920, 0.72], a: [5600, 920, 0.72] },
      { da: [TAGLIO.x + 40, 860, 1.5], a: [TAGLIO.x + 40, 855, 1.6], morbida: true },
      { da: [5700, 920, 0.78], a: [5700, 910, 0.72], morbida: true },
    ]), i.mondo),
    luce: (i) => sole("s16", i, 2.2),
    meteo: () => ({ vento: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "tenerezza", su: "resta tuo", dopo: 0.3, forza: 0.6 }] },
);
