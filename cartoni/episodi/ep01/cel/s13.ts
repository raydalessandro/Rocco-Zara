// s13 · L'ombra (p.7): Rocco dal basso, col sole alle spalle; poi la sua ombra cade su Zara tutta insieme.
import { POSE, ombraSotto } from "../../../cel/cast/rocco/moto";
import type { Attore, Istante, Luce, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { CIELO, MONDO, RAMO, TERRA, X_ROCCO, X_ZARA, ciglia, ombraZara, quando, rocco, roccoSta, zara, zaraSta } from "./incontro";
import { luceDi, rigira } from "./rigiro";

/** Il sole dietro la sua testa: controluce, il bordo acceso e lui un po' più scuro. */
const CONTROLUCE: Luce = {
  ...luceDi("s13")({ t: 0, durata: 1 }),
  ombra: "#e6dcf0",
  filo: { colore: "#fff0bc", forza: 1 },
  alone: { x: 1420, y: 230, raggio: 760, colore: "#fff0bf", forza: 0.5 },
  raggi: 1.6,
};
const xRocco = (t: number) => X_ROCCO - 24 * rampa(t, 0.35, 1.6);
/** Dal basso, da dietro la spalla di lei: lui riempie il cielo. */
const GRANDE = 1.06;
const DI_SPALLE = { x: 1130, y: 1300 } as const;
const cade = (i: Istante) => quando(i.battute[0], "cadde");

function lui(i: Istante) {
  const E = roccoSta(i, []);
  return {
    ...E,
    ...POSE.dalBasso,
    testaYaw: -0.55 + 0.06 * rampa(i.t, 0.6, 2.2),
    testaPitch: 0.36 + 0.03 * Math.sin(i.mondo * 1.9),
    gx: -0.45,
    gy: 0.75,
    pena: 0.45,
    orecchie: E.orecchie,
    zampaAlta: 0.6 * Math.sin(Math.PI * rampa(i.t, 0.35, 1.5)),
  };
}

function lei(i: Istante) {
  const fresco = i.battute[1];
  const E = zaraSta(i, []);
  const o = rampa(i.t, cade(i) - 0.1, cade(i) + 0.6);
  // dentro l'ombra l'aria è fresca: chiude gli occhi, respira, li riapre su di lui
  const f = rampa(i.t, fresco.da - 0.15, fresco.da + 0.45) * (1 - rampa(i.t, fresco.a - 0.3, fresco.a + 0.15));
  const dopo = rampa(i.t, fresco.da, fresco.a);
  return {
    ...E,
    testaPitch: -0.26 + 0.06 * o - 0.08 * f,
    testaRoll: 0.05 * f,
    gy: lerp(-0.7, -0.55, o),
    pup: lerp(0.34, 0.6, o),
    sorpresa: 0.35 * o * (1 - rampa(i.t, cade(i) + 0.9, cade(i) + 1.6)),
    chiuso: Math.max(E.chiuso, ciglia(i, "zara", [cade(i) + 1.05]), f),
    sorriso: 0.45 * dopo,
    orecchie: [E.orecchie[0] + 0.2 * (1 - o) + 0.12 * f, E.orecchie[1] + 0.2 * (1 - o) + 0.12 * f] as [number, number],
    resp: Math.sin(i.mondo * 2) * (1 + f),
  };
}

export const regia: Regia = rigira({
  luogo: "soglia",
  cielo: CIELO,
  mondoDa: MONDO + 20,
  tagli: [
    { fino: 2.6, fuoco: "terra", primoPiano: true },
    { fino: 99, fuoco: "figure" },
  ],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1560, 742, 0.745], a: [1560, 752, 0.72], morbida: true },
        { da: [1170, 890, 1.3], a: [1130, 855, 1.5], morbida: true },
      ]),
      i.mondo,
    ),
  luce: (i) => (i.taglio.n ? luceDi("s13")(i) : CONTROLUCE),
  attori(i): Attore[] {
    if (!i.taglio.n) {
      const r = rocco(xRocco(i.t), lui(i));
      const spalle = { ...zaraSta(i), yaw: 2.4, testaYaw: 1.95, testaPitch: -0.3 };
      return [{ ...r, scala: GRANDE, bordo: 1, ombraAddosso: { x: -500, forza: 0.22, colore: "rgb(86,72,120)" } }, zara(DI_SPALLE.x, spalle, { y: DI_SPALLE.y })];
    }
    const o = rampa(i.t, cade(i) - 0.1, cade(i) + 0.6);
    return [{ ...zara(X_ZARA, lei(i)), bordo: lerp(0.9, 0.2, o), ombraAddosso: { x: lerp(2100, -500, o), forza: 0.36 } }];
  },
  ombre: (i) =>
    i.taglio.n === 0
      ? [...ombraSotto(xRocco(i.q), TERRA, -0.6, GRANDE), ...ombraZara(DI_SPALLE.x, DI_SPALLE.y)]
      : // di lui qui si vede solo l'ombra, che arriva da destra e la prende tutta
        [...ombraZara(X_ZARA), { x: lerp(2500, 1330, rampa(i.q, cade(i) - 0.1, cade(i) + 0.6)), y: TERRA + 22, a: 720, b: 96, forza: 0.5 }],
  cose: (i) => (i.taglio.n ? [] : [{ tipo: "ramo", dati: { u: 10, ...RAMO } }]),
}, [
  { chi: "zara", gesto: "sollievo", su: "era fresca", forza: 0.7 },
]);
