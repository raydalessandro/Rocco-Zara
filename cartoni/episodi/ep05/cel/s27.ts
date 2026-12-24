// s27 · Coda (p.16): l'inquadratura di s20, vuota, sotto la luna. Il palo maestro dritto.
import type { Regia } from "../../../cel/motore/contratti";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { CAMERA } from "./s20";

export const regia: Regia = popola({
  luogo: "conca_molo_nuovo",
  fondale: "notteLuna",
  cielo: 6,
  mondoDa: 830,
  peso: true,
  terreno: true,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: () => CAMERA,
  luce: (i) => luceFilm("ep05", "s27", i.t / i.durata),
  meteo: () => ({ vento: 0.08 }),
  attori: () => [],
}, { quanto: 0.5 });
