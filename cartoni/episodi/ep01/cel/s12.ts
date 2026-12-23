// s12 · CRACK (p.7): Rocco nasconde il corno, fa un passo, il ramo esplode. «Scusa!»
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro, scossa } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { clamp, lerp, rampa, scatto } from "../../../cel/motore/numeri";
import { DA, SCOSTA, X_ROCCO, X_ZARA, ombreATerra, rocco, roccoFermo, zara, zaraFerma } from "./incontro";

/** Il ramo si rompe (secondi della prova). */
const CRACK = 9.75;
const prova = (i: Istante) => i.t + DA.s12;

const xRocco = (t: number) => lerp(X_ROCCO.prima, X_ROCCO.dopo, rampa(t, 9.0, 9.62));
const xZara = (i: Istante) => X_ZARA + ([2, 3].includes(i.taglio.n) ? SCOSTA.zara : 0);

function posaRocco(i: Istante) {
  const t = prova(i);
  const E = roccoFermo(t, i.bocca("rocco"));
  // nasconde il corno girando la testa, poi gli scappa un'occhiata
  const via = t < 8.6 ? (t < 5.85 ? 1 : 1 - rampa(t, 6.0, 6.9) + rampa(t, 7.7, 8.4) * 0.75) : 0;
  E.testaYaw = lerp(-0.72, 0.42, via);
  E.gx = lerp(-0.5, -0.9, via);
  E.gy = lerp(0.4, 0.35, via);
  E.pena = 0.45 + 0.3 * via;
  E.orecchie = [E.orecchie[0] + 0.18 * via, E.orecchie[1] + 0.18 * via];
  if (t > 4.2 && t < 4.95) E.zampaAlta = Math.max(0, Math.sin((t - 4.2) * 4.2)) * 0.5;
  // il passo
  if (t > 8.6 && t < CRACK) {
    E.zampaAlta = Math.sin(clamp((t - 8.85) / 0.9) * Math.PI * 0.98) * 2.1;
    E.testaPitch = 0.16 + 0.06 * rampa(t, 9.0, 9.62);
  }
  if (t >= CRACK && t < 14.4) {
    // il sussulto, poi guarda gli uccelli
    const s = scatto(t, CRACK, 0.6);
    const st = 1 - rampa(t, 12.4, 14.2);
    const o = lerp(0.12, 0.75, st) * s;
    E.pena = 1;
    E.orecchie = [E.orecchie[0] + o, E.orecchie[1] + o];
    E.pup = lerp(0.5, 0.36, st);
    E.testaPitch = 0.16 - 0.16 * st + (t < 10.6 ? -0.08 * Math.exp(-(t - CRACK) * 4) : 0);
    E.gx = lerp(-0.3, -0.75, rampa(t, 10.9, 11.4));
    E.gy = lerp(0.5, -0.85, rampa(t, 10.7, 11.2));
    E.testaYaw = -0.72;
    E.sorriso = -0.55;
  }
  if (t >= 14.4) {
    // «Scusa!»: al ramo, agli uccelli, e un po' anche a lei
    const giu = rampa(t, 16.1, 16.5) * (1 - rampa(t, 17.0, 17.4));
    const su = rampa(t, 17.0, 17.5) * (1 - rampa(t, 18.3, 18.7));
    const lei = rampa(t, 18.3, 18.8);
    E.gx = -0.1 - 0.3 * su - 0.5 * lei;
    E.gy = 0.35 + 0.6 * giu - 1.2 * su + 0.1 * lei;
    E.testaPitch = 0.14 + 0.2 * giu - 0.2 * su + 0.08 * lei - 0.1 * Math.exp(-Math.pow((t - 14.95) * 5, 2));
    E.testaYaw = -0.5 + 0.12 * giu - 0.16 * su - 0.14 * lei;
    E.testaRoll = -0.06 * giu + 0.07 * lei;
    E.pena = 1 - 0.25 * lei;
    E.sorriso = -0.35 + 0.75 * lei;
    E.orecchie = [0.55 + 0.1 * giu - 0.5 * su - 0.15 * lei, 0.55 + 0.1 * giu - 0.45 * su - 0.1 * lei];
    E.pup = 0.5;
  }
  return E;
}

function posaZara(i: Istante) {
  const t = prova(i);
  const E = zaraFerma(t, i.bocca("zara"));
  if (t < 3.6) {
    E.rabbia = 0.35;
    E.orecchie = [0.12, 0.1];
  }
  if (t >= CRACK && t < 20) {
    // si schiaccia col pelo dritto, poi segue lo stormo
    const s = scatto(t, CRACK, 0.5);
    const st = 1 - rampa(t, 12.6, 14);
    const segue = rampa(t, 11.1, 11.7) * (1 - rampa(t, 13.2, 13.8));
    const o = 0.95 * st * s;
    E.sorpresa = st * s;
    E.pup = lerp(0.42, 0.26, st);
    E.orecchie = [E.orecchie[0] + o, E.orecchie[1] + o];
    E.schiaccia = st * s * 1.3;
    E.gonfia = 0.55 * st * s;
    E.coda = 1.6 * st * s;
    E.sorriso = -0.6 * st;
    E.testaYaw = lerp(0.62, -0.2, segue);
    E.gx = lerp(0.45, -0.4, segue);
    E.gy = lerp(-0.4, -0.8, segue);
    E.testaPitch = lerp(-0.12, -0.3, segue);
  }
  return E;
}

export const regia: Regia = {
  luogo: "soglia",
  mondoDa: DA.s12,
  tagli: [
    { fino: 3.85 },
    { fino: 6.15, fuoco: "terra", primoPiano: false },
    { fino: 8.9, fuoco: "figure" },
    { fino: 10.65, fuoco: "terra", primoPiano: false },
    { fino: 14.7 },
    { fino: 99, fuoco: "figure" },
  ],
  camera: (i) =>
    respiro(
      scossa(
        perTaglio(i, [
          { da: [1500, 800, 0.74], a: [1500, 795, 0.79] },
          { da: [2010, 1075, 1.75], a: [1850, 1075, 1.75] },
          { da: [1850, 650, 1.36], a: [1810, 630, 1.5] },
          { da: [1850, 1090, 1.5], a: [1850, 1090, 1.56] },
          { da: [1470, 790, 0.74], a: [1470, 810, 0.79] },
          { da: [1560, 680, 1.24], a: [1545, 665, 1.36] },
        ]),
        prova(i),
        CRACK,
      ),
      i.mondo,
    ),
  luce: () => LUCI.giorno,
  attori: (i) => [zara(xZara(i), posaZara(i)), rocco(xRocco(prova(i)), posaRocco(i))],
  ombre: (i) => ombreATerra(xRocco(i.q + DA.s12), xZara(i)),
  cose(i) {
    const q = i.q + DA.s12;
    const cose = [
      { tipo: "ramo", dati: { u: q - CRACK } },
      { tipo: "schegge", dati: { u: q - CRACK } },
    ];
    if (i.taglio.n < 4) return cose;
    return [{ tipo: "stormo", piano: "lontano", p: 0.5, dati: { u: prova(i) - 9.98 } }, ...cose];
  },
};
