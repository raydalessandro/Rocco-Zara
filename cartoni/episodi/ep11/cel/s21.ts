// s21 · Coda (p.17): la stessa loggia, quasi nera. Solo i titoli dell'episodio: nel film non c'è.
import { fondaleFilm, luceFilm } from "../../../film/colori";
import type { Regia } from "../../../cel/motore/contratti";
import { type Lista, VICINO, lei, scaglie } from "./scaglie";

const L: Lista = { incide: -9, finito: -8, posa: -7, prima: 1 };

export const regia: Regia = {
  luogo: "anguicorte_ombra",
  fondale: fondaleFilm("ep11", "s21"),
  cielo: 3,
  mondoDa: 754,
  peso: true,
  terreno: true,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: () => ({ x: VICINO[0], y: VICINO[1], z: VICINO[2] }),
  luce: (i) => luceFilm("ep11", "s21", i.t / i.durata),
  meteo: () => ({ vento: 0.05 }),
  velo: () => ({ colore: "#0b0a12", forza: 0.94 }),
  attori: (i) => [lei(i, L)],
  cose: (i) => scaglie(i, L),
};
