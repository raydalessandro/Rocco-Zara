// Il fondo dei titoli di coda: il Gran Fiume di notte, la stessa inquadratura con cui finisce ep12 (s23), senza nessuno.
//   npm run cartone:cel -- --prova cartoni/film/fiume.ts     → poi cartoni/film/coda.ts ci mette titoli e musica
import type { Prova } from "../cel/motore/contratti";
import { camTra, respiro } from "../cel/motore/camera";
import { fondaleFilm, luceFilm } from "./colori";

export const prova: Prova = {
  durata: 68,
  regia: {
    luogo: "gran_fiume",
    fondale: fondaleFilm("ep12", "s23"),
    tagli: [{ fino: 999 }],
    // si alza piano verso il cielo: i titoli stanno lì
    camera: (i) => respiro(camTra([3250, 820, 0.68], [3250, 760, 0.66], i.t / i.durata, true), i.mondo),
    luce: () => luceFilm("ep12", "s23", 1),
    attori: () => [],
    meteo: () => ({ vento: 0.2 }),
  },
};
