// s02 · Zara arriva di corsa (p.1): bassa e veloce, poi l'involto che le batte sul fianco, poi piccola nella salita.
import { type PosaZara, passoZara } from "../../../cel/cast/zara/posa";
import { luogo } from "../../../cel/luoghi/soglia_laghi";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, liscio } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { dopoAttesa } from "../attese";
import { VELOCE, ombra, vita, zara } from "./zara_sola";
import { luceDi, rigira } from "./rigiro";

const YAW = 1.3;
/** Da dove riparte a ogni stacco: la strada è sempre quella, cambia il pezzo di collina. */
const DA = [700, 1750, 2700] as const;

function lei(i: Istante, t: number): { x: number; y: number; posa: PosaZara } {
  const x = DA[i.taglio.n] + VELOCE * Math.sin(YAW) * (t - i.taglio.da);
  return {
    x,
    y: luogo.terra(x),
    posa: {
      ...vita(i, [1.7, 5.4]),
      inPiedi: 1,
      corsa: 1,
      passo: passoZara(VELOCE * t, 1) + 0.001,
      yaw: YAW,
      testaYaw: 1.12,
      testaPitch: -0.04,
      gx: 0.4,
      orecchie: [0.42, 0.42],
      bocca: 0.2,
      sorriso: 0.55,
    },
  };
}

export const regia: Regia = popola(rigira(dopoAttesa("s02", {
  luogo: "soglia_laghi",
  cielo: 2,
  tagli: [{ fino: 2.7 }, { fino: 4.4, fuoco: "figure" }, { fino: 99 }],
  camera(i) {
    const { x, y } = lei(i, i.t);
    const { n, u } = i.taglio;
    // l'affianca: lei guadagna un poco, e la camera la riprende
    if (n === 0) return { x: x + lerp(250, 90, liscio(u)), y: y - 190, z: 1.12 };
    if (n === 1) return { x: x + lerp(-10, 30, u), y: y - 185, z: 2.15 };
    // da lontano: la salita è grande, lei è una riga arancione
    const X = DA[2] + 900;
    return { x: X + 260 * u, y: luogo.terra(X) - 250 - 50 * u, z: 0.72 };
  },
  luce: luceDi("s02"),
  meteo: () => ({ vento: 0.45, luccichii: 0.5 }),
  attori(i) {
    const { x, y, posa } = lei(i, i.t);
    return [zara(x, y, posa)];
  },
  ombre(i) {
    const { x, y } = lei(i, i.q);
    return ombra(x, y, 240, 0.5);
  },
})));
