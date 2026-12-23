// s18 · Seduta male (p.13): Cervara di tre quarti, la schiena storta, un ciuffo piegato.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { batti } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { cervara } from "./comune";
import { FACCIA } from "./s17";

/** Com'è lei stanotte: in disordine. */
export const STORTA = { male: 1, triste: 0.85, ciuffi: [1, 0.15] as [number, number], sorriso: -0.05, testaPitch: 0.1, gy: 0.45, pup: 0.66 };
const attori = (i: Istante): Attore[] => [cervara(i, FACCIA.lei, FACCIA.y, { ...STORTA, yaw: 0.6, testaYaw: 0.45, resp: 1.4 * Math.sin(i.t * 1.5), chiuso: batti(i.t, [3.1, 8.6]) })];
export const regia: Regia = recita(
  {
    luogo: "coppelle",
    fondale: fondaleFilm("ep03", "s18"),
    mondoDa: 620,
    tagli: [{ fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => respiro(camTra([2130, 1000, 1.05], [2100, 930, 1.4], i.taglio.u, true), i.mondo),
    luce: (i) => luceFilm("ep03", "s18", i.t / i.durata),
    peso: true,
    terreno: true,
    meteo: () => ({ vento: 0.08, nebbia: 0.2 }),
    attori,
  },
);
