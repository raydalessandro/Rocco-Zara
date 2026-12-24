// s17 · Il saluto vero (p.15): lontano, piccolo, il mulo al centro. Il basto che cade. La schiena dritta. Le teste che si abbassano, una dopo l'altra.
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { BLOCCO, TERRA } from "../../../cel/luoghi/anguicorte_lontana";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { bufalo, cammino, gira, davanti, mastino, mulo, rocco, zara } from "./comune";
import { tempi } from "./tempi";

const T = tempi("ep11", "s17");
const GIU = T.quando("la colonna ferma") - 0.5;
const CADE = T.quando("tolto davanti") - 0.1;
const DRITTO = T.quando("Il mulo restò") - 0.4;
const FILA = T.quando("I bufali") - 0.5;
const VERO = T.quando("Quello vero") - 0.6;
const { x: X, y: Y, s: S } = BLOCCO;
/** I bufali della fila, dal più vicino al più lontano dal mulo: si abbassano in quest'ordine. */
const BUFALI = [{ x: 310, seme: 1 }, { x: -300, seme: 2 }, { x: 590, seme: 3 }, { x: -580, seme: 4 }, { x: -860, seme: 5 }] as const;

function laggiu(i: Istante): Attore[] {
  const { t } = i;
  const piccolo = { scala: S, appoggia: true, bordo: 0.5 };
  const inizio = T.quando("abbassarono") - 0.2;
  const guardia = cammino("guardia", t, CADE + 1.1, 4, -190);
  const volta = rampa(t, CADE + 0.4, CADE + 1.3);
  return [
    ...BUFALI.map((b, k) => {
      const giu = rampa(t, inizio + k * 0.75, inizio + 1.2 + k * 0.75);
      const v = b.x > 0 ? -1 : 1;
      return bufalo(i, X + b.x, Y - 12 + (k % 2) * 6, { seme: b.seme, yaw: 1.05 * v, testaYaw: 1 * v, collo: lerp(0.2, -0.75, giu), testaPitch: 0.4 * giu, gy: 0.5 * giu }, piccolo);
    }),
    ...(i.taglio.n > 2 ? [] : [mastino(i, X + 165 - guardia.dx, Y + 14, { seme: 1, yaw: lerp(-1.1, 1.1, volta), testaYaw: lerp(-1.05, 1.1, volta), ...gira(t, CADE + 0.4, CADE + 1.3, guardia.posa) }, piccolo)]),
    mulo(i, X, Y, { basto: t < CADE ? 1 : 0, yaw: -0.7, testaYaw: -0.55, testaPitch: lerp(0.12, -0.06, rampa(t, DRITTO, DRITTO + 1.4)), collo: 0.35 * rampa(t, DRITTO, DRITTO + 1.4), orecchie: [0, 0], resp: 1.2 * Math.sin(t * 1.4) }, piccolo),
  ];
}
function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  if (n > 0 && n < 4) return laggiu(i);
  // di spalle, sul poggio: guardano giù
  const china = n === 4 ? rampa(t, VERO + 1.2, VERO + 2.6) : 0;
  return [
    ...laggiu(i),
    zara(i, 3330, TERRA + 20, { yaw: -2.2, testaYaw: -2.25, testaPitch: 0.08 + 0.12 * china, orecchie: [0.1, 0.1] }),
    rocco(i, 4010, TERRA + 10, { yaw: -2.25, testaYaw: -2.2, testaPitch: lerp(0.12, 0.5, china), collo: 60 * china, orecchie: [0.15 + 0.25 * china, 0.15 + 0.25 * china] }),
  ];
}
const cose = (i: Istante): Cosa[] => (i.t < CADE ? [] : [davanti("basto", { x: X + 34, y: Y + 26, scala: S * 1.15, giu: rampa(i.t, CADE, CADE + 0.42) })]);
export const regia: Regia = popola(recita(
  {
    luogo: "anguicorte_lontana",
    fondale: fondaleFilm("ep11", "s17"),
    cielo: 1,
    mondoDa: 660,
    peso: true,
    terreno: true,
    tagli: [
      { fino: GIU, primoPiano: false },
      { fino: DRITTO, primoPiano: false, sfuma: 1 },
      { fino: FILA, primoPiano: false },
      { fino: VERO, primoPiano: false },
      { fino: 99, primoPiano: false, sfuma: 1.2 },
    ],
    camera: (i) => respiro(perTaglio(i, [
      { da: [3000, 950, 0.66], a: [2960, 950, 0.67], morbida: true },
      { da: [X + 20, 1010, 1.5], a: [X + 20, 1015, 1.6], morbida: true },
      { da: [X - 5, 1052, 3], a: [X - 5, 1050, 3] },
      { da: [X - 110, 1000, 1.14], a: [X - 110, 1000, 1.14] },
      { da: [2960, 950, 0.67], a: [2960, 950, 0.67] },
    ]), i.mondo),
    luce: (i) => luceFilm("ep11", "s17", i.t / i.durata),
    meteo: () => ({ vento: 0.2 }),
    attori,
    cose,
  },
  { vita: { mulo: 0.4, bufalo: 0.4 } },
));
