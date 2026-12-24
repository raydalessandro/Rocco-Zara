// s12 sul set · Tre (p.12): il Mastino viene dritto verso di noi, a camera ferma. Poi un movimento solo: Rocco di fronte,
// e ci si avvicina piano, dal fiato lasciato andare fino al bianco. Il bianco non si apre: si apre in s13.
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { clamp, lerp, rampa } from "../../../cel/motore/numeri";
import { tra } from "../../../cel/prove/pose";
import { daPosto } from "../../../cel/set/camera";
import { ASPETTA, AL_CIELO, bianco, carica, lui, rocco, sole } from "../cel/duello";
import { BIANCO } from "../cel/s12";
import { tempi } from "../../ep11/cel/tempi";
import { MASTINO, ROCCO, VERSO_LUI, VERSO_ROCCO, fra, nelMondo, sulSet } from "./comune";

const T = tempi("ep12", "s12");
const LUI = T.quando("E Rocco smise") - 0.3;
const FIATO = T.quando("smise di tenere") + 0.2;
const ALZA = T.quando("e restò fermo") - 0.5;
const R = ROCCO[0] - 60;

function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 0) {
    const c = carica(t, { da: T.quando("Tre") - 0.2, urto: LUI + 0.4, x0: MASTINO[0] + 900, x1: -250 });
    return [lui(i, c.x, 0, { ...c.posa, yaw: VERSO_ROCCO, testaYaw: VERSO_ROCCO, testaPitch: 0.14, rabbia: 0.6 })];
  }
  const p = tra<PosaRocco>({ ...ASPETTA, testaPitch: 0.2 }, AL_CIELO, rampa(t, ALZA, ALZA + 2.2));
  // il fiato va via, e le spalle scendono
  return [rocco(i, R, 0, { ...p, yaw: VERSO_LUI, testaYaw: (p.testaYaw ?? 0) + 0.3, resp: lerp(1.6, -0.6, rampa(t, FIATO, FIATO + 1.4)), chiuso: Math.max(rampa(t, ALZA + 0.7, ALZA + 1.7), 0.05), scossa: 0 })];
}
const ARRIVA = daPosto([-1650, 330], [500, -40], { alta: 330, guarda: 420, lente: 2300 });
const LO = fra(R).controcampo("coraggio", 0, { testa: 0.45, fuori: 24, stringe: 1.24, posto: 0.47, alto: 0.46, sopra: -30 });
export const regia: Regia = sulSet("s12", {
  mondoDa: 1045,
  tagli: [{ fino: LUI }, { fino: 99 }],
  obiettivo: (i) => (i.taglio.n === 0 ? ARRIVA : LO.a(clamp((i.t - LUI) / (BIANCO + 0.2 - LUI)))),
  sfoca: (i) => [1.5, 4][i.taglio.n],
  luce: (i) => sole("s12", i, 2.4),
  lunga: 2.1,
  meteo: () => ({ vento: 0.05 }),
  velo: (i) => bianco(i.t, BIANCO, 99, 1, 1),
  attori,
  cose: (i, o) => (i.taglio.n === 0 ? [] : [nelMondo(o, "fiato", [R + 560, 470, 90], { u: (i.t - FIATO) / 2.6, verso: 1, grande: 1.2 })]),
});
