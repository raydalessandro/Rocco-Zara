// s19 · L'ultimo inchino (p.16): il mulo da solo. L'inchino, intero, a nessuno. Si volta verso casa, e l'ombra gli fa strada.
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { TERRA } from "../../../cel/luoghi/anguicorte";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { cammino, gira, mulo } from "./comune";
import { tempi } from "./tempi";

const T = tempi("ep11", "s19");
const VICINO = T.quando("L'inchino da servizio") - 0.5;
const SI_VOLTA = T.quando("Poi si voltò") - 0.4;
const VA = T.quando("e il tramonto") - 0.3;
const X = 2760;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const giu = rampa(t, VICINO - 0.6, VICINO + 1.4) * (1 - rampa(t, SI_VOLTA - 1.5, SI_VOLTA - 0.1));
  const volta = rampa(t, SI_VOLTA + 0.1, SI_VOLTA + 1.5);
  const m = cammino("mulo", t, VA, T.durata - VA + 6, -1500);
  return [mulo(i, X + m.dx, TERRA, { basto: 0, yaw: lerp(1.1, -1.2, volta), testaYaw: lerp(1.05, -1.2, rampa(t, SI_VOLTA - 0.1, SI_VOLTA + 1.1)), testaPitch: -0.02, collo: 0.25 * volta, inchino: giu, orecchie: [0.05, 0.05], ...gira(t, SI_VOLTA + 0.1, SI_VOLTA + 1.5, m.posa) })];
}
export const regia: Regia = popola(recita(
  {
    luogo: "anguicorte",
    fondale: fondaleFilm("ep11", "s19"),
    cielo: 4,
    mondoDa: 710,
    peso: true,
    terreno: true,
    tagli: [{ fino: VICINO, primoPiano: false }, { fino: SI_VOLTA, primoPiano: false, sfuma: 1 }, { fino: 99, primoPiano: false, sfuma: 0.8 }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [2820, 890, 0.64], a: [2820, 890, 0.66], morbida: true },
      { da: [X + 60, 1050, 1.05], a: [X + 60, 1050, 1.1], morbida: true },
      { da: [2480, 900, 0.68], a: [2240, 890, 0.62], morbida: true },
    ]), i.mondo),
    // il sole basso alle spalle: l'ombra è molto più lunga di lui, e va verso casa
    luce: (i) => ({ ...luceFilm("ep11", "s19", i.t / i.durata), portata: { lunga: 2.4, forza: 0.6, morbida: 0.35 } }),
    meteo: () => ({ vento: 0.25 }),
    attori,
  },
  { vita: 0.4 },
), { quanto: 0.4 });
