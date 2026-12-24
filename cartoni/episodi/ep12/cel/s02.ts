// s02 · Il cane è il dente (p.2): accucciati dietro la roccia. Il naso di Zara lavora. In alto, due ali che girano senza fretta.
import { inTondo } from "../../../cel/cast/artiglio/posa";
import { RIPARO } from "../../../cel/luoghi/valico";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { artiglio, rocco, zara } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s02");
const LEI = T.quando("Un dente solo") - 0.6;
const ALI = T.quando("Artiglio") - 0.4;
const [ZX, RX] = [RIPARO.x + 130, RIPARO.x - 330];

function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 2) {
    const g = inTondo(0.02 + (t - ALI) / 9, 620);
    return [{ ...artiglio(i, 2700 + g.x, 640 + g.y, g.posa, { appoggia: false }), scala: 1.25 }];
  }
  const cane = rampa(t, T.quando("E il cane") - 0.5, T.quando("E il cane") + 0.1);
  return [
    rocco(i, RX, RIPARO.y - 10, { yaw: 0.95, testaYaw: lerp(0.85, 0.75, cane), testaPitch: 0.2, abbassa: 0.7, collo: 20, gx: 0.3, pena: 0.35, sorriso: -0.1, orecchie: [0.3, 0.3] }),
    zara(i, ZX, RIPARO.y + 40, { yaw: 0.95, testaYaw: lerp(1, -0.45, cane), testaPitch: lerp(-0.12, -0.22, cane), acquattata: 0.8, inPiedi: 1, orecchie: [0.1, 0.1], sorriso: -0.1, coda: 0.2 }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "valico",
    fondale: fondaleFilm("ep12", "s02"),
    cielo: 2,
    mondoDa: 824,
    peso: true,
    terreno: true,
    tagli: [{ fino: LEI, primoPiano: false }, { fino: ALI, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [1230, 1200, 0.8], a: [1200, 1200, 0.82], morbida: true },
      { da: [ZX - 40, 1240, 1.36], a: [ZX - 40, 1236, 1.44], morbida: true },
      { da: [2700, 760, 0.76], a: [2700, 740, 0.76], morbida: true },
    ]), i.mondo),
    luce: (i) => luceFilm("ep12", "s02", i.t / i.durata),
    meteo: () => ({ vento: 0.3 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "annusa", su: "porte non hanno", dopo: 0.4 }] },
);
