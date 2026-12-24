// s06 · La scaglia di cera (p.6): dove la luce si ferma, una testa sottile. Una punta che incide. La scaglia va a posto, in fila.
import { fondaleFilm, luceFilm } from "../../../film/colori";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { CAMPO, type Lista, VICINO, lei, scaglie } from "./scaglie";
import { tempi } from "./tempi";

const T = tempi("ep11", "s06");
const STRETTO = T.quando("incise un nome") - 0.5;
const L: Lista = { incide: T.quando("incise un nome") - 0.8, finito: T.fine("tratto dopo tratto") + 0.4, posa: T.quando("Era il punto") - 0.3, prima: 0 };

export const regia: Regia = popola(recita(
  {
    luogo: "anguicorte_ombra",
    fondale: fondaleFilm("ep11", "s06"),
    cielo: 3,
    mondoDa: 495,
    peso: true,
    terreno: true,
    tagli: [{ fino: STRETTO, primoPiano: false }, { fino: 99, primoPiano: false, sfuma: 1 }],
    // non ci si avvicina: due sguardi fermi
    camera: (i) => respiro(perTaglio(i, [{ da: CAMPO, a: CAMPO }, { da: VICINO, a: VICINO }]), i.mondo),
    luce: (i) => luceFilm("ep11", "s06", i.t / i.durata),
    meteo: () => ({ vento: 0.05 }),
    attori: (i: Istante) => [lei(i, L)],
    cose: (i) => scaglie(i, L),
  },
  { vita: 0.25 },
), { quanto: 0.2 });
