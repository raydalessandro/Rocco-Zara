// s24 · Alla luce nuova (p.17): tutto il regno che sale in fila, bagnato, verso il cerchio di pietre.
import { cammina, ombraSotto } from "../../../cel/cast/rocco/moto";
import { passoCustode } from "../../../cel/cast/custode/posa";
import { passoLince } from "../../../cel/cast/lince/posa";
import { passoZara } from "../../../cel/cast/zara/posa";
import { camTra, respiro } from "../../../cel/motore/camera";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { TAU } from "../../../cel/motore/numeri";
import { Y } from "./corte";
import { type Attore, linceFerma, ombra, roccoFermo, scena, zaraFerma } from "./comune";

const { durata } = scena("s24");
const V = 95;
/** La fila, dalla testa alla coda. Il Custode è già su: è partito prima. */
const FILA = [["cervara", 1130, 0], ["lontra", 770, 2], ["lontra", 500, 5], ["lince", 130, 4], ["brenta", -200, 0], ["lince", -560, 6]] as const;
const R = (t: number) => cammina(t, { da: -2, durata: durata + 5, passi: 17, yaw: 1.1 });

export const regia: Regia = {
  luogo: "coppelle",
  fondale: "albaLavata",
  cielo: 4,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([1660, 930, 0.64], [2230, 930, 0.68], i.taglio.u, true), i.mondo),
  luce: () => LUCI.albaLavata,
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
      { chi: "rocco", x: 1720 + c.dx, y: Y - 60, posa: { ...roccoFermo(i, 1, [3]), ...c.posa, testaYaw: 1, testaPitch: 0.24 + (c.posa.testaPitch ?? 0), fango: 0.6, bagnato: 0.2 } },
      ...fila.reverse(),
      { chi: "zara", x: 2420 + d, y: Y + 40, posa: { ...zaraFerma(i, 1, [2.6]), yaw: 1.15, testaYaw: 0.95, testaPitch: 0.04, passo: passoZara(d / 0.91, 0) } },
    ];
  },
  ombre: (i) => [...ombraSotto(1720 + R(i.q).dx, Y - 60, 1.1, 1, 0.35), ...FILA.map(([, x]) => ombra(x + V * i.q, Y + 40, 170, 0.35)), ombra(2420 + V * i.q, Y + 40, 180, 0.4)],
};
