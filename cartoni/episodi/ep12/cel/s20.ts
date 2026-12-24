// s20 · Il Gran Fiume (p.18): le canne si aprono, e il fiume prende tutto. I due piccolissimi, vicini, in basso. Nessuno parla.
import { TERRA } from "../../../cel/luoghi/gran_fiume";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { respiro } from "../../../cel/motore/camera";
import { lerp, liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { rocco, zara } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s20");
const attori = (i: Istante): Attore[] => [
  rocco(i, 3440, TERRA + 20, { yaw: 2.6, testaYaw: 2.5, testaPitch: 0.02, orecchie: [0, 0] }, { scala: 0.62 }),
  zara(i, 3130, TERRA + 40, { yaw: 2.7, testaYaw: lerp(2.7, 2.9, rampa(i.t, 6, 8)), testaPitch: -0.1, orecchie: [0, 0], coda: 0 }, { scala: 0.62 }),
];
export const regia: Regia = popola(recita(
  {
    luogo: "gran_fiume",
    fondale: fondaleFilm("ep12", "s20"),
    cielo: 5,
    mondoDa: 1205,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    // dalle canne all'acqua, piano; poi si resta
    camera: (i) => {
      const u = liscio(rampa(i.t, 0.8, T.durata * 0.62, (x) => x));
      return respiro({ x: lerp(1660, 3260, u), y: 880, z: lerp(0.7, 0.62, u) }, i.mondo);
    },
    luce: (i) => luceFilm("ep12", "s20", i.t / i.durata),
    meteo: () => ({ vento: 0.2 }),
    attori,
  },
  {},
), { quanto: 0.7 });
