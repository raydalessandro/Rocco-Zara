// s15 · Il campo è vostro (p.15): il Mastino guarda il valico, il campo, il corno. A lungo. Poi un passo di lato: e nel quadro si apre la strada.
import { TAGLIO } from "../../../cel/luoghi/valico";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm } from "../../../film/colori";
import { cammino, gira, lui, rocco, sole, zara } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s15");
const SCEGLIE = T.quando("Scegliere") - 0.5;
const VOSTRO = T.quando("Il campo è vostro") - 1.7;
const [X, Y] = [TAGLIO.x + 10, 1330];

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  const m = cammino("mastino", t, VOSTRO + 0.1, 2, 520);
  const lato = rampa(t, VOSTRO - 0.4, VOSTRO + 0.2) * (1 - rampa(t, VOSTRO + 2, VOSTRO + 2.8));
  // il valico, dietro; il campo; il corno
  const [a, b, c] = [rampa(t, SCEGLIE + 0.4, SCEGLIE + 1.4), rampa(t, SCEGLIE + 2.4, SCEGLIE + 3.2), rampa(t, SCEGLIE + 4.1, SCEGLIE + 4.9)];
  const sguardo = lerp(lerp(lerp(-0.85, 0.75, a), -0.25, b), -0.95, c);
  const altrove = rampa(t, VOSTRO + 2.2, VOSTRO + 3.4);
  const cane = lui(i, X + m.dx, Y, {
    yaw: lerp(lerp(-0.7, 1.05, lato), 0.55, rampa(t, VOSTRO + 2, VOSTRO + 2.8)), testaYaw: lerp(sguardo, 0.95, Math.max(lato * 0.6, altrove)),
    testaPitch: lerp(lerp(0.02, 0.16, b * (1 - c)), 0.02, altrove), triste: 0.25 * a, ...(t < VOSTRO + 1.5 ? gira(t, VOSTRO - 0.4, VOSTRO + 0.2, m.posa, 1) : gira(t, VOSTRO + 2, VOSTRO + 2.8, m.posa, 1)),
  });
  if (n === 1) return [cane];
  return [
    cane,
    rocco(i, 4330, 1420, { yaw: 1.15, testaYaw: 1, testaPitch: 0.06, sorriso: 0.05, pena: 0.15, orecchie: [0.05, 0.05] }),
    zara(i, 3840, 1470, { yaw: 1.1, inPiedi: 1, ampiezza: 0, testaYaw: 1.05, testaPitch: -0.1, orecchie: [0.05, 0.05], coda: 0.1 }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "valico",
    fondale: fondaleFilm("ep12", "s15"),
    cielo: 5,
    mondoDa: 1095,
    peso: true,
    terreno: true,
    tagli: [{ fino: SCEGLIE, primoPiano: false }, { fino: VOSTRO, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [4980, 930, 0.64], a: [4980, 930, 0.64] },
      { da: [X - 60, 870, 1.15], a: [X - 60, 860, 1.25], morbida: true },
      { da: [5120, 930, 0.64], a: [5280, 930, 0.66], morbida: true },
    ]), i.mondo),
    luce: (i) => sole("s15", i, 2.2),
    meteo: () => ({ vento: 0.15, piena: 1 }),
    attori,
  },
  { vita: { mastino: 0.4 } },
);
