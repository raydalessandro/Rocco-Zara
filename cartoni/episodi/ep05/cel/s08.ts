// s08 · Gente che passa (p.4): il quadro scivola di lato e il tasso è già lì, mezzo coperto, un orecchio verso i ladri. Rocco tira dritto.
import { GIUNTE } from "../../../cel/cast/tasso/gesti";
import { TRA_I_BANCHI } from "../../../cel/luoghi/forterocca_mercato";
import { camTra, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { alla, roccoVa, tasso, zara } from "./comune";

const PIANO = 2.6;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const vede = alla(i, "il tasso impeccabile");
  const gira = rampa(t, vede - 1.4, vede - 0.7);
  return [
    tasso(i, TRA_I_BANCHI.x, TRA_I_BANCHI.y, { yaw: 0.35, testaYaw: 0.3, mani: GIUNTE, sorriso: 0.5, gx: 0.2, orecchie: [-0.55, 0], chiuso: 0.12 }),
    zara(i, 2540, 1420, { yaw: 0.5, testaYaw: lerp(0.1, 0.85, gira), testaPitch: -0.02, gx: 0.5 * gira }),
    // un'occhiata, e poi via: gli occhi tornano sulla strada
    roccoVa(i, 4080, 1440, { da: vede + 0.9, durata: 4.5, passi: 8, yaw: -0.95 }, { gx: -0.5 * gira + 0.35 * rampa(t, vede + 0.6, vede + 1), testaPitch: 0.05 * gira, sorriso: 0, pup: 0.48 }),
  ];
}
export const regia: Regia = popola(recita({
  luogo: "forterocca_mercato",
  fondale: "giorno",
  cielo: 4,
  mondoDa: 260,
  peso: true,
  terreno: true,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([2050, 940, 0.82], [3260, 950, 0.8], rampa(i.t, 0.1, PIANO), true), i.mondo),
  luce: (i) => luceFilm("ep05", "s08", i.t / i.durata),
  meteo: () => ({ vento: 0.2 }),
  attori,
}), { quanto: 0.2 });
