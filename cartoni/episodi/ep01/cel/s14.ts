// s14 · Sei piccola / Sono giovane (p.8): si dicono i nomi, e passano i giorni.
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { lerp, rampa, scatto } from "../../../cel/motore/numeri";
import { DA, SCOSTA, X_ROCCO, X_ZARA, ombreATerra, rocco, roccoFermo, zara, zaraFerma } from "./incontro";

const prova = (i: Istante) => i.t + DA.s14;
const X = X_ROCCO.dopo - 42;
const xRocco = (i: Istante) => X + ([1, 3].includes(i.taglio.n) ? SCOSTA.rocco : 0);
const xZara = (i: Istante) => X_ZARA + (i.taglio.n === 2 ? SCOSTA.zara : 0);
/** «Tornarono l'indomani»: la luce va verso sera. */
const sera = (i: Istante) => rampa(prova(i), 43.8, 48.6);

function posaRocco(i: Istante) {
  const t = prova(i);
  const E = roccoFermo(t, i.bocca("rocco"));
  if (t < 35.9) {
    // «Sei piccola»: la studia, con la testa di lato
    const n = rampa(t, 30.2, 31.0);
    E.testaYaw = -0.55;
    E.testaRoll = lerp(0, 0.13, rampa(t, 28.4, 28.9)) - 0.05 * n;
    E.testaPitch = 0.18 + (t < 29.9 ? 0.04 * Math.sin((t - 28.7) * 5) : 0);
    E.gx = -0.55;
    E.gy = 0.5;
    E.pena = 0.3;
    E.sorriso = 0.1 + 0.3 * n;
    E.orecchie = [0, 0.1];
    E.pup = 0.54;
  } else if (t < 43.3) {
    // «Anch'io», e gira la testa per nascondere il corno. Poi sbircia: «Rocco.»
    const g = rampa(t, 38.0, 38.7);
    const sbircia = rampa(t, 39.3, 39.7);
    E.testaYaw = lerp(-0.55, 0.5, g) - 0.22 * sbircia;
    E.testaRoll = -0.05 * g;
    E.testaPitch = 0.14 + 0.1 * g;
    E.gx = lerp(-0.5, 0.4, g) - 1.25 * sbircia * g;
    E.gy = 0.42;
    E.pena = 0.35 + 0.5 * g;
    E.sorriso = 0.35 - 0.1 * g + 0.25 * rampa(t, 40.5, 41);
    E.orecchie = [0.1 + 0.3 * g, 0.1 + 0.3 * g];
    E.pup = 0.54;
  } else {
    const f = rampa(t, 45.2, 46);
    E.testaYaw = -0.75;
    E.testaPitch = 0.22;
    E.gx = -0.5;
    E.gy = 0.5;
    E.pena = 0.15;
    E.sorriso = 0.4 + 0.6 * f;
    E.felice = f;
    E.chiuso = Math.max(E.chiuso, t > 46 && t < 47 ? rampa(t, 46, 46.2) * (1 - rampa(t, 46.8, 47)) : 0);
    E.orecchie = [0.02, 0.05];
    E.testaRoll = 0.05 * f;
    E.pup = 0.54;
  }
  return E;
}

function posaZara(i: Istante) {
  const t = prova(i);
  const E = zaraFerma(t, i.bocca("zara"));
  if (t < 33.2) {
    E.testaPitch = -0.12;
    E.pup = 0.56;
    E.sorriso = 0.05;
    E.orecchie = [0.05, 0.08];
    E.testaRoll = 0;
  } else if (t < 41) {
    // «Sono giovane.»: si gonfia tutta
    const g = scatto(t, 33.3, 0.6) * (1 - rampa(t, 35.4, 36.4));
    E.gonfia = g;
    E.testaPitch = -0.18 - 0.17 * g;
    E.rabbia = 0.75 * g;
    E.chiuso = Math.max(E.chiuso, 0.12 * g);
    E.testaYaw = 0.5;
    E.gy = -0.25;
    E.sorriso = -0.15;
    E.orecchie = [0.1 * g, 0.1 * g];
    E.coda = g;
    E.testaRoll = -0.03 * g;
  } else {
    const f = rampa(t, 42.1, 42.7);
    E.testaYaw = 0.5;
    E.testaPitch = -0.18;
    E.gy = -0.45;
    E.sorriso = 0.1 + 0.5 * f;
    E.felice = 0.35 * f;
    E.pup = 0.5;
    E.testaRoll = 0.03 + 0.03 * f;
    if (t >= 43.3) {
      const g = rampa(t, 46.6, 47.3);
      E.testaYaw = 0.66;
      E.testaPitch = -0.22;
      E.sorriso = 0.5 + 0.4 * g;
      E.felice = 0.5 + 0.4 * g;
    }
  }
  return E;
}

export const regia: Regia = {
  luogo: "soglia",
  mondoDa: DA.s14,
  tagli: [
    { fino: 5.077, fuoco: "figure" },
    { fino: 7.777, fuoco: "figure" },
    { fino: 13.077, fuoco: "figure" },
    { fino: 15.177, fuoco: "figure" },
    { fino: 99 },
  ],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1525, 690, 1.3], a: [1535, 680, 1.4] },
        { da: [985, 840, 1.6], a: [985, 825, 1.72] },
        { da: [1835, 655, 1.45], a: [1850, 650, 1.52] },
        { da: [990, 825, 1.7], a: [990, 820, 1.76] },
        { da: [1470, 830, 0.92], a: [1490, 795, 0.72], morbida: true },
      ]),
      i.mondo,
    ),
  luce: (i) => mescolaLuce(LUCI.giorno, LUCI.tramonto, sera(i)),
  nuvole: (i) => -150 * sera(i),
  attori: (i) => [
    // nel dialogo Zara è ancora dentro l'ombra di lui
    { ...zara(xZara(i), posaZara(i)), bordo: prova(i) < 43 ? 0.25 : 0.41, ombraAddosso: { x: -500, forza: prova(i) < 43 ? 0.36 : 0.26 } },
    rocco(xRocco(i), posaRocco(i)),
  ],
  ombre: (i) => ombreATerra(xRocco(i), xZara(i), prova(i) < 43 ? 1 : 0.75, sera(i)),
  cose: () => [{ tipo: "ramo", dati: { u: 10 } }],
};
