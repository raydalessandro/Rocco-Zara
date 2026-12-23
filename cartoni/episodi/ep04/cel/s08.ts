// s08 · In testa (p.5): Cervara sul primo masso, dritta, manda avanti la fila col muso.
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { type Attore, MASSI, NOTTE, linceFerma, ombra, pausa, portatrice, scena } from "./comune";

const { b } = scena("s08");
const [testa, zampa, masso] = b;
const PARLA = pausa(testa, zampa);
const TUTTI = pausa(zampa, masso);
const P = MASSI[0];
/** Il cenno del muso: di là. */
const cenno = (t: number, a: number) => rampa(t, a, a + 0.35) * (1 - rampa(t, a + 0.55, a + 1.0));

export const regia: Regia = {
  luogo: "rivalba",
  fondale: "notteTempesta",
  cielo: 5,
  tagli: [{ fino: PARLA, primoPiano: false }, { fino: TUTTI, fuoco: "terra", primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1620, 940, 0.8], a: [1720, 950, 0.92], morbida: true },
        { da: [1660, 930, 1.5], a: [1665, 935, 1.62], morbida: true },
        { da: [1900, 950, 0.88], a: [2000, 950, 0.88], morbida: true },
      ]),
      i.mondo,
    ),
  luce: () => NOTTE,
  meteo: () => ({ vento: 0.4, piena: 0.93 }),
  attori(i): Attore[] {
    const { t } = i;
    const C = linceFerma(i, 1, 0);
    const c = cenno(t, testa.da + 2.2) + cenno(t, lerp(testa.da, testa.a, 0.7)) + cenno(t, zampa.da + 0.2) + cenno(t, masso.da + 0.5);
    const guarda = rampa(t, masso.a - 0.7, masso.a - 0.2); // «si fa così»: alla fila
    const cervara: Attore = {
      chi: "cervara",
      x: P.x + 40,
      y: P.y + 8,
      posa: { ...C, yaw: 0.55, collo: 0.6, testaYaw: lerp(lerp(-0.5, 1.05, c), -0.75, guarda), testaPitch: -0.06 - 0.12 * c, bocca: i.bocca("cervara"), bagnato: 0.25, chiuso: batti(t, [2.1, 6.4, zampa.a + 0.4, masso.a + 0.2]) },
    };
    const vai = (x0: number, seme: number, da: number, porta?: "cucciolo" | "cesta") => portatrice(i, x0 + 175 * Math.max(0, t - da), x0, { seme, porta });
    // chi è già passato, e chi aspetta sulla passerella
    return [vai(2110, 2, 0.8), vai(2640, 4, 0.2), cervara, vai(1190, 6, 1e3, "cucciolo"), vai(860, 3, 1e3, "cesta")];
  },
  ombre: () => [ombra(P.x + 40, P.y, 190), ombra(1190, 1180), ombra(860, 1180)],
};
