// s26 · Ha un nome (p.16): la Leonessa attraversa tutti e gli mette la zampa sulla spalla. Lui la guarda in faccia, il
// corno impolverato di pietra, dentro il quadro. Lei e lui alla stessa altezza.
import { passoFelino } from "../../../cel/cast/leonessa/posa";
import { POSE, fermo } from "../../../cel/cast/rocco/moto";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, rocco, sta, tra, va, zara } from "./comune";

function attori(i: Istante): Attore[] {
  const m = va(i.t, -2.6, 3.6, 620);
  const siede = liscio(rampa(i.t, 0.7, 1.5));
  const zampa = liscio(rampa(i.t, dice(i, "la forza che serviva") - 0.6, dice(i, "la forza che serviva") + 0.5));
  const nome = da(i, "Ha un nome", -0.2, 0.8);
  const corno = da(i, "E un corno", 0.2, 0.7);
  return [
    sta(i, "capocava", 1, 1800, 1270, { yaw: 0.7, testaYaw: 0.75, testaPitch: -0.12 }, { scala: 0.9 }),
    sta(i, "riccio", 2, 1960, 1290, { capo: 1, yaw: 0.7, testaPitch: -0.25 }, { scala: 0.9 }),
    zara(i, 3560, 1290, { yaw: -0.6, testaYaw: -0.65, testaPitch: -0.22, gx: -0.4, gy: -0.4, sorriso: 0.25 * nome }),
    rocco(i, 3090, 1330, {
      ...fermo(i.mondo, -0.95), ...POSE.assiderato, sdraiato: 0, testaYaw: tra(-1, -0.72, nome), testaPitch: tra(0.4, 0.12, nome) - 0.1 * corno, collo: tra(64, 0, nome) - 20 * corno, chiuso: tra(0.5, 0.06, nome),
      gx: -0.45, gy: tra(0.4, 0, nome), trema: tra(0.45, 0.1, nome), sorriso: 0.05 + 0.25 * corno, pena: 0.35 - 0.2 * corno, orecchie: [0.45 - 0.3 * nome, 0.45 - 0.3 * nome], pup: 0.5 + 0.07 * nome,
    }),
    sta(i, "leonessa", 3, 1690 + m.d, 1400, {
      yaw: 0.85, testaYaw: 0.9, testaPitch: tra(-0.02, -0.12, nome), inPiedi: 1 - siede, passo: siede < 1 ? passoFelino("leonessa", m.d) : 0, ampiezza: m.vivo, zampaA: [40, -150, 215], zampaSu: zampa, gx: 0.4, gy: -0.15, sorriso: 0.15 * corno, collo: 0.5,
    }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s26"),
    luogo: "argine_chiuso",
    mondoDa: 510,
    tagli: [{ fino: 99, primoPiano: false, fuoco: "figure" }],
    camera: (i) => respiro(camTra([2560, 900, 0.86], [2610, 830, 1.12], i.t / i.durata, true), i.mondo),
    meteo: () => ({ vento: 0.1, nebbia: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "capisce", su: "Ha un nome", dopo: 0.5, forza: 0.6 }] },
), { quanto: 0.3 });
