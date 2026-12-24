// s05 · I nodi addosso (p.3): un polso, una porta, il palo. Lo stesso nodo, sempre nello stesso punto; poi si apre in alto.
import { PALO, PORTA } from "../../../cel/luoghi/forterocca_piazza";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { gracchi, muto, riccio, rocco, zara } from "./comune";

const CAPRIOLO = { x: 1960, y: 1330 };
function attori(i: Istante): Attore[] {
  const polso = muto(i, CAPRIOLO.x, CAPRIOLO.y, { seme: 2, giovane: 1, polsi: 6, yaw: -0.55, testaYaw: -0.4 });
  if (i.taglio.n < 3) return [polso];
  return [
    ...gracchi(i, 2900, 420, 3, 520, 0.5),
    polso,
    muto(i, 2960, 1330, { seme: 4, polsi: 4, yaw: -0.9 }),
    riccio(i, 2790, 1350, { seme: 1, corda: 1, yaw: 0.6 }),
    zara(i, 2170, 1560, { yaw: 2.8, testaYaw: 2.7, testaPitch: -0.3 }),
    rocco(i, 3300, 1580, { yaw: -2.75, testaYaw: -2.8, testaPitch: -0.12 }),
  ];
}
export const regia: Regia = popola(recita({
  luogo: "forterocca_piazza",
  fondale: "giorno",
  cielo: 6,
  mondoDa: 180,
  peso: true,
  terreno: true,
  tagli: [{ fino: 4.4, fuoco: "figure", primoPiano: false }, { fino: 5.9, primoPiano: false }, { fino: 8.4, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [CAPRIOLO.x - 24, CAPRIOLO.y - 74, 4.3], a: [CAPRIOLO.x - 24, CAPRIOLO.y - 78, 4.7], morbida: true },
        { da: [PORTA.x + 40, PORTA.y - PORTA.h * 0.5, 2.5], a: [PORTA.x + 40, PORTA.y - PORTA.h * 0.53, 2.65], morbida: true },
        { da: [PALO.x, 980, 2.4], a: [PALO.x, 900, 2.4], morbida: true },
        { da: [PALO.x, 860, 0.86], a: [2660, 850, 0.68], morbida: true },
      ]),
      i.mondo,
    ),
  luce: (i) => luceFilm("ep05", "s05", i.t / i.durata),
  meteo: () => ({ vento: 0.4 }),
  attori,
}));
