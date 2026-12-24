// s17 · Orme (p.16): il cerchio dall'alto, lo stesso sguardo di s05. Adesso le orme lo attraversano, grandi e piccole. Piene di sole.
import type { Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { respiro } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { DALL_ALTO } from "./s05";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s17");
const DENTRO = T.fine("dall'altro") - 0.6;
const cose = (i: Istante): Cosa[] => [{ tipo: "orme", piano: "dietro", dati: { entrano: 1, escono: rampa(i.t, T.quando("e ne uscirono") - 1.4, DENTRO + 1.6), zara: true } }];
export const regia: Regia = recita(
  {
    luogo: "valico_alto",
    fondale: fondaleFilm("ep12", "s17"),
    cielo: 5,
    mondoDa: 1140,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro({ x: DALL_ALTO[0], y: DALL_ALTO[1], z: DALL_ALTO[2] }, i.mondo),
    luce: (i) => luceFilm("ep12", "s17", i.t / i.durata),
    meteo: () => ({ vento: 0.15 }),
    attori: () => [],
    cose,
  },
  {},
);
