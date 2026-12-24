// s27 · Una spina nel piede (p.16): l'orso di lato, la strada vuota davanti a lui per tutto il quadro. Si tocca la fascia.
// Riparte, e il doppio passo è un poco più lento.
import { SULLA_FASCIA } from "../../../cel/cast/orso/index";
import { doppioPasso } from "../../../cel/cast/orso/posa";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, sta, tra } from "./comune";

function attori(i: Istante): Attore[] {
  const tocca = liscio(da(i, "La mia parola", -0.9, 0.9));
  const via = dice(i, "l'hanno spesa") + 1.9;
  const giu = liscio(rampa(i.t, via - 0.5, via + 0.3));
  const o = doppioPasso(Math.max(0, i.t - via), undefined, 2.9);
  const strada = liscio(da(i, "La mia parola", 1.1, 1.2));
  return [
    sta(i, "orso", 1, 1580 + o.strada, 1370, {
      fascia: 1, ritta: 1 - giu, yaw: tra(0.55, 1.2, giu), testaYaw: tra(tra(0.05, 0.85, strada), 1.1, giu), testaPitch: tra(0.18, 0.02, strada) + 0.12 * giu, gx: tra(-0.2, 0.5, strada), gy: tra(0.4, 0, strada),
      mani: SULLA_FASCIA, opera: tocca * (1 - giu), triste: 0.75, sorriso: -0.5, passo: o.passo, ampiezza: giu,
    }, { bocca: "giurato" }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s27"),
    terreno: false,
    luogo: "argine_via_chiuso",
    mondoDa: 530,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra([2320, 960, 0.72], [2340, 960, 0.72], i.t / i.durata), i.mondo),
    meteo: () => ({ vento: 0.12, nebbia: 0.4 }),
    attori,
  },
  { gesti: [{ chi: "orso", gesto: "malinconia", su: "l'hanno spesa", dopo: 0.8 }] },
), { quanto: 0.4 });
