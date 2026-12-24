// s01a · Rivalba (p.1): le voci lontane diventano un posto. Dall'alto, si scende piano verso i Massi.
import type { Regia } from "../../../cel/motore/contratti";
import { camTra } from "../../../cel/motore/camera";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";

export const regia: Regia = popola({
  luogo: "rivalba_alto",
  fondale: fondaleFilm("ep03", "s01a"),
  cielo: 4,
  mondoDa: 20,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => camTra([2300, 850, 0.64], [2290, 950, 0.86], i.t / (i.durata + 1.5), true),
  luce: (i) => luceFilm("ep03", "s01a", i.t / i.durata),
  meteo: () => ({ vento: 0.25, nebbia: 0.45, luccichii: 0.4 }),
  attori: () => [],
});
