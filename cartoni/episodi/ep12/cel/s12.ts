// s12 · Tre (p.12): il Mastino viene con tutto. Rocco lascia andare il fiato, alza la fronte, e gira via il corno verso il cielo. Bianco. Silenzio.
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { tra } from "../../../cel/prove/pose";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm } from "../../../film/colori";
import { AL_CIELO, ASPETTA, MX, RX, Y, bianco, carica, davanti, lui, rocco, sole } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s12");
const LUI = T.quando("E Rocco smise") - 0.3;
const FIATO = T.quando("smise di tenere") + 0.2;
const ALZA = T.quando("e restò fermo") - 0.5;
/** Il bianco: da qui non si sente più niente. */
export const BIANCO = T.quando("L'urto non") - 1.7;
const R = RX - 60;

function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 0) {
    const c = carica(t, { da: T.quando("Tre") - 0.2, urto: LUI + 0.4, x0: MX + 800, x1: 3650 });
    return [lui(i, c.x, Y, { ...c.posa, yaw: -0.75, testaYaw: -0.6, testaPitch: 0.14, rabbia: 0.6 })];
  }
  const su = rampa(t, ALZA, ALZA + 2.2);
  const p = tra<PosaRocco>({ ...ASPETTA, testaPitch: 0.2 }, AL_CIELO, su);
  // il fiato va via, e le spalle scendono
  return [rocco(i, R, Y, { ...p, resp: lerp(1.6, -0.6, rampa(t, FIATO, FIATO + 1.4)), chiuso: Math.max(rampa(t, ALZA + 0.7, ALZA + 1.7), 0.05), scossa: 0 })];
}
const cose = (i: Istante): Cosa[] => (i.taglio.n === 0 ? [] : [davanti("fiato", { x: R + 480, y: Y - 410, u: (i.t - FIATO) / 2.6, verso: 1, grande: 1.3 })]);
export const regia: Regia = recita(
  {
    luogo: "valico",
    fondale: fondaleFilm("ep12", "s12"),
    cielo: 4,
    mondoDa: 1045,
    peso: true,
    terreno: true,
    tagli: [{ fino: LUI, primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [4700, 1000, 1.0], a: [4500, 1000, 1.05], morbida: true },
      // si stringe piano, e poi resta
      { da: [R + 170, 800, 1.2], a: [R + 170, 745, 1.62], morbida: true },
    ]), i.mondo),
    luce: (i) => sole("s12", i, 2.4),
    meteo: () => ({ vento: 0.05 }),
    // il bianco non si apre: si apre in s13
    velo: (i) => bianco(i.t, BIANCO, 99, 1, 1),
    attori,
    cose,
  },
  {},
);
