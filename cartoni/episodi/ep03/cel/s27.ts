// s27 · Lo specchio (p.17): i due riflessi uno accanto all'altro. La domanda. Poi quattro secondi fermi.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { batti, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { cervara, zara } from "./comune";
import { ACQUA, specchiata } from "./s26";

function attori(i: Istante): Attore[] {
  const { t } = i;
  const [guarda, chi] = i.battute;
  const v = rampa(t, guarda.da + 0.8, guarda.da + 1.8) - rampa(t, chi.da - 1.2, chi.da - 0.2);
  // nell'ultimo silenzio i due riflessi sono uguali: fermi tutti e due
  const pari = rampa(t, 0.5, chi.a + 1);
  return [
    cervara(i, ACQUA.lei.x, ACQUA.lei.y, { yaw: -0.2, testaYaw: -0.1, testaPitch: -0.04, sorriso: 0.1, chiuso: batti(t, [3.7, chi.a + 2]) }, specchiata(0.04 + 0.06 * pari, 0.14)),
    zara(i, ACQUA.zara.x, ACQUA.zara.y, { involto: 0, yaw: 0.15, testaYaw: 0.05 + 0.4 * v, testaPitch: 0.03, gx: 0.5 * v, pup: 0.58, sorriso: 0.08, chiuso: batti(t, [2.6, chi.a + 1.92]) }, specchiata(0.16 - 0.06 * pari, 0.14)),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "vespro_specchio",
    fondale: fondaleFilm("ep03", "s27"),
    cielo: 2,
    mondoDa: 925.6,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra([1810, 1070, 1.08], [1810, 1050, 1.32], i.t / (i.battute[1].a + 1), true), i.mondo),
    luce: (i) => luceFilm("ep03", "s27", i.t / i.durata),
    peso: true,
    terreno: true,
    inerzia: true,
    meteo: () => ({ vento: 0.05, nebbia: 0.15 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "dubbio", su: "chi delle due", dopo: 0.4, forza: 0.6 }] },
);
