// s23 · Fine del primo film (p.19): l'acqua nel buio, e una luce piccola che ci scorre sopra. Niente gesti. Il nero arriva da solo.
import type { Regia } from "../../../cel/motore/contratti";
import { respiro } from "../../../cel/motore/camera";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";

export const regia: Regia = recita(
  {
    luogo: "gran_fiume",
    fondale: fondaleFilm("ep12", "s23"),
    cielo: 5,
    mondoDa: 1260,
    tagli: [{ fino: 99, primoPiano: false }],
    // ferma, a lungo: qui ci vanno sopra le ultime righe, dell'episodio e del film
    camera: (i) => respiro({ x: 3250, y: 820, z: 0.68 }, i.mondo * 0.5),
    luce: (i) => luceFilm("ep12", "s23", i.t / i.durata),
    meteo: () => ({ vento: 0.08 }),
    attori: () => [],
  },
  {},
);
