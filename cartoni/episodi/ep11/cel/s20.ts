// s20 · La lista (p.17): la loggia vuota. La punta che incide, con calma. La scaglia sopra le altre, ferma. Titolo di coda, e nero.
import { fondaleFilm, luceFilm } from "../../../film/colori";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { CAMPO, type Lista, VICINO, lei, scaglie } from "./scaglie";
import { tempi } from "./tempi";

const T = tempi("ep11", "s20");
const STRETTO = T.quando("Aspide incise") - 0.4;
const L: Lista = { incide: T.quando("Aspide incise") - 0.3, finito: T.fine("un nome nuovo") + 0.3, posa: T.quando("La lista crebbe") - 0.2, prima: 1 };
const NERO = T.fine("restò lì") + 0.7;

export const regia: Regia = recita(
  {
    luogo: "anguicorte_ombra",
    fondale: fondaleFilm("ep11", "s20"),
    cielo: 3,
    mondoDa: 740,
    peso: true,
    terreno: true,
    tagli: [{ fino: STRETTO, primoPiano: false }, { fino: 99, primoPiano: false, sfuma: 1 }],
    camera: (i) => respiro(perTaglio(i, [{ da: CAMPO, a: CAMPO }, { da: VICINO, a: VICINO }]), i.mondo),
    luce: (i) => luceFilm("ep11", "s20", i.t / i.durata),
    meteo: () => ({ vento: 0.05 }),
    // il nero sale piano, e la scaglia è l'ultima a sparire: le righe del titolo arrivano in s21
    velo: (i) => ({ colore: "#0b0a12", forza: 0.94 * rampa(i.t, NERO, NERO + 2.2) }),
    attori: (i: Istante) => [lei(i, L)],
    cose: (i) => scaglie(i, L),
  },
  { vita: 0.25 },
);
