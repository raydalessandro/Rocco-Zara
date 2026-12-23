// s13 · L'ombra (p.7): il sole alle spalle di Rocco, e la sua ombra cade su Zara tutta insieme.
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { DA, X_ROCCO, X_ZARA, ombreATerra, rocco, roccoFermo, zara, zaraFerma } from "./incontro";

const prova = (i: Istante) => i.t + DA.s13;
/** Mezzo passo avanti: è lui che porta l'ombra. */
const xRocco = (t: number) => lerp(X_ROCCO.dopo, X_ROCCO.dopo - 42, rampa(t, 22.3, 23.2));
const avanza = (t: number) => rampa(t, 22.6, 23.5);

function posaRocco(i: Istante) {
  const t = prova(i);
  return {
    ...roccoFermo(t, i.bocca("rocco")),
    pena: 0.5,
    sorriso: 0.1,
    gx: -0.6,
    gy: 0.6,
    testaYaw: -0.75,
    testaPitch: 0.2,
    orecchie: [0.2, 0.2] as [number, number],
    zampaAlta: Math.sin(rampa(t, 22.3, 23.2) * Math.PI) * 0.6,
  };
}

function posaZara(i: Istante) {
  const t = prova(i);
  const E = zaraFerma(t, i.bocca("zara"));
  const ombra = rampa(t, 22.6, 23.4);
  // dentro l'ombra l'aria è fresca: chiude gli occhi un momento
  const fresco = rampa(t, 25.5, 26.0) * (1 - rampa(t, 27.4, 27.7));
  return {
    ...E,
    testaPitch: -0.24 + 0.12 * ombra - 0.1 * fresco,
    gy: lerp(-0.7, -0.5, ombra),
    pup: lerp(0.36, 0.56, ombra),
    sorpresa: 0.3 * rampa(t, 22.8, 23.2) * (1 - rampa(t, 24, 24.6)),
    chiuso: Math.max(E.chiuso, fresco),
    sorriso: 0.05 + 0.4 * fresco,
    orecchie: [0.05 + 0.1 * fresco, 0.08 + 0.1 * fresco] as [number, number],
    testaRoll: 0.04 * fresco,
  };
}

export const regia: Regia = {
  luogo: "soglia",
  mondoDa: DA.s13,
  tagli: [{ fino: 99, fuoco: "figure" }],
  camera: (i) => respiro(perTaglio(i, [{ da: [1230, 850, 1.22], a: [1170, 830, 1.36], morbida: true }]), i.mondo),
  luce: () => LUCI.giorno,
  attori(i) {
    const t = prova(i);
    const z = zara(X_ZARA, posaZara(i));
    if (t > 22.5) {
      z.ombraAddosso = { x: lerp(2100, -500, rampa(t, 22.6, 23.4)), forza: 0.36 };
      z.bordo = lerp(0.9, 0.25, avanza(t));
    }
    return [z, rocco(xRocco(t), posaRocco(i))];
  },
  ombre: (i) => ombreATerra(xRocco(i.q + DA.s13), X_ZARA, avanza(prova(i))),
  cose: () => [{ tipo: "ramo", dati: { u: 10 } }],
};
