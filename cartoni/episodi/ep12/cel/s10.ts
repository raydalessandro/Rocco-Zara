// s10 · Due (p.10): più basso, più cattivo. Una zampa di Rocco va indietro, entra nella sua ombra, e lì si pianta. Zara sul bordo, in piedi.
import { incassa } from "../../../cel/cast/rocco/moto";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro, scossa } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm } from "../../../film/colori";
import { ASPETTA, FUORI, RX, URTO_X, Y, bianco, carica, davanti, lui, rocco, sole, zara } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s10");
const URTO = T.quando("La seconda dice") - 2.4;
const PARTE = Math.min(T.fine("Due") + 0.1, URTO - 1.7);
const PASSO = T.quando("Rocco arretrò") - 0.5;
const LEI = T.fine("lì si piantò") + 0.5;
const R = RX - 40;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  if (n === 2) return [zara(i, FUORI.x, FUORI.y, { yaw: 1, inPiedi: 1, ampiezza: 0, testaYaw: 1.05, testaPitch: -0.1, orecchie: [0.1, 0.1], sorriso: -0.3, coda: 0.5, pup: 0.6 })];
  const c = carica(t, { da: PARTE, urto: URTO, x1: URTO_X - 40 });
  const a = incassa(t, { da: URTO, yaw: 1.2 });
  // la zampa va indietro quando lo si dice, vista da vicino
  const b = incassa(t, { da: PASSO + 0.5, forza: 0.35, passo: true, yaw: 1.2 });
  const spinge = 1 - rampa(t, LEI - 1.5, LEI);
  const cane = t < URTO + 0.35 ? lui(i, c.x, Y, { ...c.posa, testaPitch: 0.16, rabbia: 0.7 }) : lui(i, URTO_X + 250 + b.dx, Y, { yaw: -1.1, carica: 0.75 * spinge, testaPitch: 0.12, rabbia: 0.4 * spinge });
  return [
    cane,
    rocco(i, R + a.dx + b.dx, Y, { ...ASPETTA, ...a.posa, arretra: b.posa.arretra, arretraAlta: b.posa.arretraAlta, spinta: 0.45 * spinge + (a.posa.spinta ?? 0), testaPitch: 0.3 + (a.posa.testaPitch ?? 0) + 0.5 * (b.posa.testaPitch ?? 0), chiuso: Math.max(0.35 * rampa(t, URTO, URTO + 0.1), rampa(t, URTO - 0.2, URTO - 0.05) * (1 - rampa(t, URTO + 1.6, URTO + 2.2))), resp: 1.6 * Math.sin(t * 2.8) }),
  ];
}
const cose = (i: Istante): Cosa[] => (i.taglio.n === 2 ? [] : [davanti("sbuffo", { x: URTO_X - 290, y: Y + 40, u: i.t - URTO, grande: 1.8, verso: 0 }), davanti("sbuffo", { x: R - 330, y: Y + 30, u: i.t - PASSO - 0.75, grande: 0.45, verso: -1 })]);
export const regia: Regia = recita(
  {
    luogo: "valico",
    fondale: fondaleFilm("ep12", "s10"),
    cielo: 4,
    mondoDa: 1006,
    peso: true,
    terreno: true,
    tagli: [{ fino: PASSO, primoPiano: false }, { fino: LEI, primoPiano: false }, { fino: 99, primoPiano: false }],
    // come s08, più vicino e più basso
    camera: (i) => scossa(respiro(perTaglio(i, [
      { da: [R + 330, 985, 0.88], a: [R + 330, 985, 0.88] },
      { da: [R - 230, 1300, 1.95], a: [R - 260, 1300, 2], morbida: true },
      { da: [FUORI.x + 500, 1080, 0.95], a: [FUORI.x + 500, 1080, 0.95] },
    ]), i.mondo), i.t, URTO, 20),
    luce: (i) => sole("s10", i, 2.3),
    meteo: () => ({ vento: 0.1 }),
    velo: (i) => bianco(i.t, URTO, 0.6, 1.5),
    attori,
    cose,
  },
  {},
);
