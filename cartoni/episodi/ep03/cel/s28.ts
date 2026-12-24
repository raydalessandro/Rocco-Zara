// s28 · Coda (p.17): il lago fermo all'alba, e il titolo.
import type { Regia } from "../../../cel/motore/contratti";
import { camTra } from "../../../cel/motore/camera";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";

export const regia: Regia = popola({
  luogo: "vespro_largo",
  fondale: fondaleFilm("ep03", "s28"),
  cielo: 2,
  mondoDa: 950,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => camTra([2450, 940, 0.7], [2450, 880, 0.64], i.t / i.durata, true),
  luce: (i) => luceFilm("ep03", "s28", i.t / i.durata),
  meteo: () => ({ vento: 0.06, nebbia: 0.35 }),
  attori: () => [],
}, { quanto: 0.5 });
