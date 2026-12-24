// s03 · In cima si fermò (p.1): la frenata e il fiato, l'erba da sola come un pelo che respira, e la luce intera con lei dentro.
import { type PosaZara, passoZara } from "../../../cel/cast/zara/posa";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { clamp, lerp, rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { dopoAttesa } from "../attese";
import { quando } from "./incontro";
import { VELOCE, ombra, vita, zara } from "./zara_sola";
import { luceDi, rigira } from "./rigiro";

const TERRA = 1190;
const X = 1360;
const YAW = 1.3;
/** Il galoppo si spegne qui. */
const FRENA = 0.3;
const strada = (t: number) => {
  const u = clamp((t - FRENA) / 0.6);
  return VELOCE * Math.min(t, FRENA) + VELOCE * 0.6 * (u - u * u + (u * u * u) / 3);
};
const ARRIVO = strada(9);

function lei(i: Istante, t: number): { x: number; posa: PosaZara } {
  const E = vita(i, [1.7, 7.9]);
  const [, erba] = i.battute;
  if (i.taglio.n === 2) {
    // seduta di spalle: guarda di qua, poi di là
    const g = rampa(t, i.taglio.da + 0.5, i.taglio.da + 1.9);
    return { x: 1290, posa: { ...E, yaw: 2.6, testaYaw: lerp(-2.65, -3.75, 1 - g) + Math.PI * 2, testaPitch: -0.03, coda: 0.15 + 0.12 * Math.sin(t * 1.5) } };
  }
  const s = strada(t);
  const ferma = rampa(t, FRENA + 0.05, FRENA + 0.4);
  const su = rampa(t, FRENA + 0.6, FRENA + 1.2);
  // il fiato grosso, che si calma
  const calma = rampa(t, 2.2, erba.a);
  const fiato = Math.sin((t - FRENA) * lerp(8, 5, calma)) * rampa(t, 1.3, 1.6) * (1 - 0.75 * calma);
  return {
    x: X - ARRIVO + s,
    posa: {
      ...E,
      inPiedi: 1,
      corsa: 1,
      passo: passoZara(s / Math.sin(YAW), 1) + 0.001,
      ampiezza: 1 - ferma,
      frena: ferma * (1 - su),
      yaw: lerp(YAW, 0.95, su),
      testaYaw: lerp(1.15, 0.7, su),
      testaPitch: lerp(-0.03, -0.1, su),
      orecchie: [lerp(0.45, E.orecchie[0], su), lerp(0.45, E.orecchie[1], su)],
      bocca: lerp(0.18, 0.2 + 0.09 * fiato, clamp(ferma)) * (1 - calma),
      sorriso: 0.45,
      resp: fiato * 2,
      gx: 0.35,
      gy: -0.1,
      coda: 0.25,
    },
  };
}

export const regia: Regia = popola(rigira(dopoAttesa("s03", {
  luogo: "soglia",
  cielo: 2,
  tagli: [{ fino: 2.75 }, { fino: 5.6, fuoco: "terra", primoPiano: false }, { fino: 99 }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1290, 960, 0.98], a: [1390, 930, 1.2], morbida: true },
        // rasoterra, solo erba: piega tutta da una parte. Zara resta fuori, un pezzo di lei sembrerebbe uno sbaglio
        { da: [1960, 1165, 2.3], a: [2120, 1160, 2.15], morbida: true },
        { da: [1500, 850, 0.82], a: [1500, 838, 0.68], morbida: true },
      ]),
      i.mondo,
    ),
  luce: luceDi("s03"),
  meteo: (i) => ({ vento: lerp(0.5, 0.85, rampa(i.t, 1.6, quando(i.battute[1], "tutta da una parte"))), verso: 1, luccichii: 0.5 }),
  attori(i) {
    if (i.taglio.n === 1) return [];
    const { x, posa } = lei(i, i.t);
    return [zara(x, i.taglio.n === 2 ? 1235 : TERRA, posa)];
  },
  ombre(i) {
    if (i.taglio.n === 1) return [];
    const { x } = lei(i, i.q);
    return ombra(x, i.taglio.n === 2 ? 1235 : TERRA, i.taglio.n === 2 ? 205 : 250);
  },
}), [
  { chi: "zara", gesto: "annusa", su: "come il pelo" },
]), { quanto: 0.4 });
