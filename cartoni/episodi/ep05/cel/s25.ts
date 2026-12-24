// s25 · Due (p.15): una nocca, un sassolino piatto. Salta una volta, due, e va giù. I cerchi si allargano fino ai bordi.
import { POSE, dove } from "../../../cel/cast/rocco/moto";
import { RIVA, SALTI } from "../../../cel/luoghi/conca_ferma";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { alla, rocco } from "./comune";

const R = { x: 1880, y: RIVA.piedi + 24 };
const SPINGE = { ...POSE.misura, yaw: 0.95, testaYaw: 0.85, avanti: 30, zampaAlta: 0.25 };
const N = dove(SPINGE, "zampa");
const S0 = { x: R.x + N.x + 70, y: R.y + 8 };
const LANCIO = (i: Istante) => alla(i, "sassolino") + 1.1;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const q = LANCIO(i);
  // nessuno a destra, nessuno a sinistra
  const spia = Math.sin(rampa(t, 0.5, 2.2) * Math.PI * 2);
  const su = rampa(t, q - 1.9, q - 1) * (1 - rampa(t, q + 0.9, q + 1.7));
  const dai = rampa(t, q - 0.16, q + 0.02) - rampa(t, q + 0.4, q + 1.1);
  const segue = rampa(t, q + 0.1, q + 1.4);
  const fiero = rampa(t, alla(i, "Due, decise"), alla(i, "Due, decise") + 1);
  return [rocco(i, R.x, R.y, { ...SPINGE, nocca: su, zampaAlta: 0.25 * su, avanti: 30 * su + 34 * dai, testaYaw: lerp(0.85 + 0.24 * spia, 0.95, segue), gx: lerp(0.8 * spia, 0.5, segue), gy: lerp(0.7 * su, 0.1, segue), testaPitch: lerp(0.12 + 0.16 * su, 0.08, segue), sorriso: 0.1 + 0.55 * fiero, pena: 0, pup: 0.56, orecchie: [0.05, 0.05] })];
}
function cose(i: Istante): Cosa[] {
  const u = i.t - LANCIO(i);
  return [{ tipo: "sassetto", piano: "davanti", dati: { x0: S0.x, y0: S0.y, punti: SALTI, u: Math.max(0, u) } }];
}
export const regia: Regia = popola(recita(
  {
    luogo: "conca_ferma",
    fondale: "tramonto",
    cielo: 8,
    mondoDa: 760,
    peso: true,
    terreno: true,
    tagli: [{ fino: 3.6, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2150, 890, 0.96], a: [2150, 890, 0.99], morbida: true }, { da: [2560, 905, 0.82], a: [2560, 905, 0.82] }]), i.mondo),
    luce: (i) => luceFilm("ep05", "s25", i.t / i.durata),
    meteo: () => ({ vento: 0.05 }),
    attori,
    cose,
  },
  { gesti: [{ chi: "rocco", gesto: "fierezza", su: "buon inizio", dopo: 0, forza: 0.7 }] },
));
