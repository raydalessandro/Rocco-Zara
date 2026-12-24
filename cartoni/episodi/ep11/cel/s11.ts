// s11 · Li riconobbe (p.10): il muso del mulo, per la prima volta di fronte. Un attimo d'argine, di notte. Poi Rocco, uguale. Il falco apre le ali.
import { fondaleFilm } from "../../../film/colori";
import { PALO, REGISTRO, TERRA } from "../../../cel/luoghi/anguicorte_varco";
import { TERRA as SULL_ARGINE } from "../../../cel/luoghi/argine";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { LUCI } from "../../../cel/motore/luci";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { artiglio, cammino, limone, mulo, rocco } from "./comune";
import { tempi } from "./tempi";

const T = tempi("ep11", "s11");
const ALZA = T.quando("alzò gli occhi") - 0.1;
const NOTTE = T.quando("li riconobbe") - 0.25;
const RESTO = T.durata - NOTTE;
const LUI = NOTTE + RESTO * 0.36;
const FALCO = NOTTE + RESTO * 0.7;
export const MULO = { x: REGISTRO.x - 330, y: 1300 } as const;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  if (n === 1) {
    const m = cammino("mulo", t, NOTTE - 1.5, 9, 900);
    return [mulo(i, 2100 + m.dx, SULL_ARGINE, { basto: 2, yaw: 1.2, testaYaw: 1.15, testaPitch: 0.3, collo: -0.3, ...m.posa })];
  }
  if (n === 2) return [rocco(i, 2700, TERRA, { yaw: -0.55, testaYaw: -0.12, testaPitch: 0.1, gx: -0.15, gy: -0.1, pup: 0.56, sorriso: 0.1, pena: 0.5, orecchie: [0, 0] })];
  if (n === 3) {
    const apre = rampa(t, FALCO + 0.25, FALCO + 1.1);
    return [artiglio(i, PALO.x, PALO.cima, { yaw: -0.6, testaYaw: -0.75, testaPitch: 0.15, ali: lerp(0.44, 1, apre), colpo: lerp(-0.6, 0.35, apre), giu: 0.3 * apre })];
  }
  const su = rampa(t, ALZA, ALZA + 0.55);
  return [mulo(i, MULO.x, MULO.y, { yaw: 0.35, testaYaw: 0.08, testaPitch: lerp(0.42, 0.02, su), gy: lerp(0.8, 0, su), gx: 0.1 * su, triste: 0.7 * su, pup: lerp(0.44, 0.54, su), orecchie: [lerp(0.25, 0.08, su), lerp(0.25, 0.08, su)] })];
}
export const regia: Regia = popola(recita(
  {
    luogo: "anguicorte_varco",
    fondale: fondaleFilm("ep11", "s11"),
    cielo: 3,
    mondoDa: 570,
    peso: true,
    terreno: true,
    tagli: [
      { fino: NOTTE, fuoco: "figure", primoPiano: false },
      { fino: LUI, primoPiano: false, luogo: "argine", fondale: "notteLuna", sfuma: 0.45 },
      { fino: FALCO, fuoco: "figure", primoPiano: false, sfuma: 0.45 },
      { fino: 99, primoPiano: false },
    ],
    camera: (i) => respiro(perTaglio(i, [
      { da: [MULO.x + 80, MULO.y - 545, 1.6], a: [MULO.x + 80, MULO.y - 550, 1.65] },
      { da: [2350, SULL_ARGINE - 330, 1.05], a: [2420, SULL_ARGINE - 330, 1.05] },
      { da: [2640, TERRA - 610, 1.2], a: [2640, TERRA - 615, 1.24] },
      { da: [PALO.x, 420, 1.35], a: [PALO.x, 420, 1.4] },
    ]), i.mondo),
    luce: (i) => (i.taglio.n === 1 ? LUCI.notteLuna : limone("s11", i.t / i.durata)),
    meteo: () => ({ vento: 0.12, piena: 0.4 }),
    attori,
  },
  { gesti: [{ chi: "mulo", gesto: "capisce", su: "gli occhi", dopo: 0.5 }], vita: { mulo: 0.6 } },
));
