// s21 · Reggo (p.14): il primo piano più vicino dell'episodio, fermo. La brina sulle ciglia, il fiato corto. Zara entra da
// un lato, e gli sta accanto al muso.
import { passoZara } from "../../../cel/cast/zara/posa";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, agganciato, da, dice, imbraco, tra, zara } from "./comune";

function attori(i: Istante): Attore[] {
  const arriva = liscio(rampa(i.t, 1.4, 3.6));
  const reggo = da(i, "Reggo", -0.3, 0.4) * (1 - da(i, "Reggo", 1.2, 0.8));
  const ancora = da(i, "Ancora", -0.3, 0.4) * (1 - da(i, "Ancora", 1.3, 0.9));
  const cede = da(i, "Le frasi intere", 0, 2);
  // il fiato esce dopo ogni parola
  const f = i.t - dice(i, "Ancora");
  const g = i.t - dice(i, "Reggo");
  const soffio = f > 0.9 ? rampa(f, 0.9, 2.5) : rampa(g, 0.8, 1.9);
  return [
    agganciato(i, { brina: tra(0.55, 0.95, i.t / i.durata), trema: 0.45 + 0.3 * (reggo + ancora), resp: Math.sin(i.mondo * 3.3), chiuso: tra(0.42, 0.24, Math.max(reggo, ancora)) + 0.3 * cede, pena: 0.6, fiato: soffio >= 1 ? 0 : soffio, gy: 0.15, pup: 0.46 }),
    zara(i, tra(1980, 2290, arriva), 1290, { yaw: 0.85, testaYaw: 0.95, testaPitch: -0.2, testaRoll: 0.05 * cede, gx: 0.55, gy: -0.25, collo: 0.55 * arriva, orecchie: [0.25 + 0.3 * cede, 0.25 + 0.3 * cede], sorriso: 0.05, pup: 0.56, inPiedi: 1, passo: passoZara((310 * arriva) / (1.05 * Math.sin(0.85))) + 0.001, ampiezza: rampa(i.t, 1.4, 1.7) * (1 - rampa(i.t, 3.1, 3.6)) }, { scala: 1.05 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s21"),
    luogo: "argine",
    mondoDa: 410,
    tagli: [{ fino: 99, primoPiano: false, fuoco: "figure" }],
    camera: (i) => respiro(camTra([2700, 800, 1.5], [2700, 795, 1.56], i.t / i.durata), i.mondo),
    meteo: () => ({ vento: 0.25, nebbia: 0.1, piena: 0.9 }),
    attori,
    cose: () => imbraco(),
  },
  { vita: { rocco: 0.3, zara: 1 }, gesti: [{ chi: "zara", gesto: "malinconia", su: "Reggo", dopo: 0.7 }, { chi: "zara", gesto: "tenerezza", su: "Le frasi intere", dopo: 0.4 }] },
));
