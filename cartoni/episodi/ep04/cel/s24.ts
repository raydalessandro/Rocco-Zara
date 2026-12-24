// s24 · Alla luce nuova (p.17): tutto il regno che sale in fila, bagnato, verso il cerchio di pietre.
import { cammina } from "../../../cel/cast/rocco/moto";
import { passoCustode } from "../../../cel/cast/custode/posa";
import { passoLince } from "../../../cel/cast/lince/posa";
import { passoZara } from "../../../cel/cast/zara/posa";
import { camTra, respiro } from "../../../cel/motore/camera";
import type { Istante } from "../../../cel/motore/contratti";
import { TAU } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { Y } from "./corte";
import { gira, type Attore, linceFerma, roccoFermo, scena, zaraFerma } from "./comune";

const { durata } = scena("s24");
const V = 95;
/** La fila, dalla testa alla coda. Il Custode è già su: è partito prima. */
const FILA = [["cervara", 1130, 0], ["lontra", 770, 2], ["lontra", 500, 5], ["lince", 130, 4], ["brenta", -200, 0], ["lince", -560, 6]] as const;
const R = (t: number) => cammina(t, { da: -2, durata: durata + 5, passi: 17, yaw: 1.1 });

export const regia = popola(gira("s24", {
  luogo: "coppelle",
  cielo: 4,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([1660, 930, 0.64], [2230, 930, 0.68], i.taglio.u, true), i.mondo),
  meteo: () => ({ vento: 0.15, luccichii: 0.4, nebbia: 0.25 }),
  attori(i: Istante): Attore[] {
    const { t } = i;
    const d = V * t;
    const fila = FILA.map(([chi, x0, seme]): Attore => {
      const x = x0 + d;
      const y = Y + 40;
      if (chi === "lontra" || chi === "brenta") return { chi, x, y: y + 14 - 8 * Math.abs(Math.sin((t * 1.6 + seme) * Math.PI)), posa: { seme, yaw: 1.05, testaYaw: 0.95, ritta: 0, passo: ((d + seme * 40) / 90) * TAU, bagnato: 0.6 } };
      return { chi, x, y, posa: { ...linceFerma(i, 1, seme, [2 + seme * 0.4]), yaw: 1.15, testaYaw: 1, testaPitch: 0.1, bagnato: 0.6, passo: passoLince(d / 0.91) + seme } };
    });
    const c = R(t);
    return [
      { chi: "custode", x: 3260 + 40 * t, y: Y - 8, posa: { yaw: 1.15, testaYaw: 1, collo: 0.5, seduto: 0, passo: passoCustode(40 * t) + 0.01 } },
      { chi: "rocco", x: 1720 + c.dx, y: Y - 60, scala: c.scala, posa: { ...roccoFermo(i, 1, [3]), ...c.posa, testaYaw: 1, testaPitch: 0.24 + (c.posa.testaPitch ?? 0), fango: 0.6, bagnato: 0.2 } },
      ...fila.reverse(),
      { chi: "zara", x: 2420 + d, y: Y + 40, posa: { ...zaraFerma(i, 1, [2.6]), yaw: 1.15, testaYaw: 0.95, testaPitch: 0.04, passo: passoZara(d / 0.91, 0) } },
    ];
  },
}), { quanto: 0.5 });
