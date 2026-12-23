// s19 · Un passo di lato (p.15): Cervara si volta e cerca Zara. Una zampa, poi l'altra: il primo masso è libero.
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Regia } from "../../../cel/motore/contratti";
import { TAU, batti, lerp, rampa } from "../../../cel/motore/numeri";
import { MASSI, NOTTE_FONDA, PIANO, linceFerma, ombra, portatrice, quando, scena, zaraFerma } from "./comune";

const { b } = scena("s19");
const [f] = b;
const P = MASSI[0];
const VOLTA = quando(f, "si voltò");
const E = quando(f, "E fece") - 0.25;
const PASSO = quando(f, "un passo") - 0.15;
/** Dov'è in testa, e dov'è dopo il passo: un poco più in là e più indietro. */
const DA = P.x + 26;
const A = P.x + 128;

export const regia: Regia = {
  luogo: "rivalba",
  fondale: "notteTempesta",
  cielo: 5,
  tagli: [{ fino: E, primoPiano: false }, { fino: PASSO - 0.5, fuoco: "terra", primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1450, 970, 1.0], a: [1430, 975, 1.1], morbida: true },
        { da: [2420, 1010, 1.2], a: [2380, 1010, 1.28], morbida: true },
        { da: [1560, 1010, 1.35], a: [1540, 1010, 1.25], morbida: true },
      ]),
      i.mondo,
    ),
  luce: () => NOTTE_FONDA,
  meteo: () => ({ vento: 0.08, piena: 0.98 }),
  attori(i): Attore[] {
    const { t } = i;
    const volta = rampa(t, VOLTA - 0.1, VOLTA + 0.8);
    // due zampe, una dopo l'altra: il peso va e viene, la testa resta su di lei
    const s = rampa(t, PASSO, PASSO + 1.7);
    const mezzo = 0.5 - 0.5 * Math.cos(s * TAU);
    const cervara: Attore = {
      chi: "cervara",
      x: lerp(DA, A, s),
      y: P.y + 6 - 12 * s - 5 * mezzo,
      posa: {
        ...linceFerma(i, 1, 0),
        yaw: lerp(0.9, 0.25, rampa(t, E - 1.2, PASSO)),
        collo: 0.5,
        testaYaw: lerp(0.95, -0.95, volta),
        testaPitch: 0.03 + 0.08 * rampa(t, PASSO + 1.4, PASSO + 2),
        passo: s * TAU + 0.01,
        ampiezza: s > 0 && s < 1 ? 0.42 : 0,
        orecchie: [0.1 * s, 0.1 * s],
        chiuso: batti(t, [VOLTA + 1.6, PASSO + 2.1]),
        bagnato: 0.25,
      },
    };
    // le linci sui massi si voltano a guardarla
    const linci = [[2110, 6, "cesta"], [2610, 2, "cucciolo"]].map(([x, seme, porta], k): Attore => {
      const a = portatrice(i, x as number, x as number, { seme: seme as number, porta: porta as "cesta", ampiezza: 0, corsa: 0 });
      return { ...a, posa: { ...a.posa, yaw: lerp(1.1, 0.5, rampa(t, E - 0.6, E + 0.6)), testaYaw: lerp(0.9, -0.85, rampa(t, E + 0.2 + 0.35 * k, E + 0.9 + 0.35 * k)), chiuso: batti(t, [E + 1.4 + k * 0.5]) } as Attore["posa"] };
    });
    const Z = zaraFerma(i, 1, [2.8, PASSO + 1.5]);
    const zara: Attore = { chi: "zara", x: 1140, y: PIANO + 10, posa: { ...Z, orecchie: [-0.2, -0.2], sorpresa: 0.35 * rampa(t, PASSO + 0.6, PASSO + 1.2), pup: 0.56, coda: 0.25 } };
    return [...linci, cervara, zara];
  },
  ombre: (i) => [ombra(lerp(DA, A, rampa(i.q, PASSO, PASSO + 1.7)), P.y, 170), ombra(1140, PIANO + 8, 190)],
};
