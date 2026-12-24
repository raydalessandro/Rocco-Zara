// s09 · L'ombra (p.9): tutto fermo. L'ombra di Rocco attraversa la neve battuta. Il Mastino ci passa dentro, e non la guarda.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm } from "../../../film/colori";
import { ASPETTA, FUORI, RX, Y, cammino, gira, lui, rocco, sole, zara } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s09");
const PASSA = T.quando("Il Mastino ci passò") - 0.7;
const R = RX - 60;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const m = cammino("mastino", t, PASSA - 1.2, T.durata - PASSA + 0.6, 620);
  const volta = rampa(t, PASSA - 2.8, PASSA - 1.2);
  return [
    lui(i, 4580 + m.dx, Y + 26, { yaw: lerp(-1.1, 1.15, volta), testaYaw: lerp(-1, 1.12, rampa(t, PASSA - 3, PASSA - 1.7)), testaPitch: 0.02, ...gira(t, PASSA - 2.8, PASSA - 1.2, m.posa) }),
    rocco(i, R, Y, { ...ASPETTA, testaYaw: lerp(0.62, 0.95, rampa(t, 0.5, 1.6)), testaPitch: 0.16, resp: 1.6 * Math.sin(t * 2.2) }),
    zara(i, FUORI.x - 40, FUORI.y, { yaw: 1.05, inPiedi: 1, ampiezza: 0, testaYaw: 1.05, testaPitch: -0.1, orecchie: [0.05, 0.05], sorriso: -0.15, coda: 0.2 }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "valico",
    fondale: fondaleFilm("ep12", "s09"),
    cielo: 4,
    mondoDa: 990,
    peso: true,
    terreno: true,
    tagli: [{ fino: PASSA, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [3900, 940, 0.62], a: [3900, 940, 0.62] }, { da: [4420, 1010, 0.86], a: [4500, 1010, 0.86], morbida: true }]), i.mondo),
    luce: (i) => sole("s09", i, 2.5),
    meteo: () => ({ vento: 0.1 }),
    attori,
  },
  { vita: { mastino: 0.4 } },
);
