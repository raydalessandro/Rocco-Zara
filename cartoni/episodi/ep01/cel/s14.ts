// s14 · Sei piccola / Sono giovane (p.8): si dicono i nomi. E poi tornano, un giorno e un altro.
import { POSE } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import { type PosaZara, passoZara } from "../../../cel/cast/zara/posa";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { clamp, lerp, rampa, scatto } from "../../../cel/motore/numeri";
import { tra } from "../../../cel/prove/pose";
import { CIELO, MONDO, NELL_OMBRA, RAMO, TERRA, X_ROCCO, X_ZARA, ombraZara, ombreDeiDue, quando, rocco, roccoSta, zara, zaraSta } from "./incontro";

const X = X_ROCCO - 42;
/** Il giorno dopo e quello dopo ancora. */
const INDOMANI = 4;
const ANCORA = 5;
/** Quello dopo ancora si siede sotto il suo mento, dentro l'ombra. */
const VICINA = 1700;

function lui(i: Istante): PosaRocco {
  const { t } = i;
  const [piccola, disse, , anchio, gira, nome] = i.battute;
  const E = roccoSta(i, [2.9, 7.4, 10.3, 16.4, 18.3]);
  if (i.taglio.n === 0) {
    // si abbassa fino a lei: la guarda dritto in faccia
    const giu = rampa(t, piccola.a - 0.1, quando(disse, "dritto"));
    return { ...tra<PosaRocco>({ ...E, pena: 0.2, sorriso: 0.15 }, { ...E, ...POSE.siAbbassa, testaYaw: -0.72, gx: -0.6, gy: 0.35, pena: 0.2, sorriso: 0.3 }, giu * 0.72), bocca: E.bocca, chiuso: E.chiuso, testaRoll: 0.1 * rampa(t, 0, 0.6) };
  }
  if (i.taglio.n <= 3) {
    // «Anch'io», e la testa se ne va dall'altra parte col corno. Poi sbircia: «Rocco.»
    const g = rampa(t, quando(gira, "girò") - 0.1, quando(gira, "girò") + 0.8);
    const sbircia = rampa(t, nome.da - 0.45, nome.da - 0.05);
    const contento = rampa(t, nome.da, nome.a + 0.4);
    return {
      ...E,
      testaYaw: lerp(-0.62, 0.5, g) - 0.24 * sbircia * g,
      testaPitch: 0.15 + 0.1 * g - 0.05 * sbircia,
      testaRoll: 0.08 * (1 - g) - 0.04 * g,
      gx: lerp(-0.5, 0.35, g) - 1.2 * sbircia * g,
      gy: 0.4,
      pena: 0.25 + 0.5 * g - 0.25 * contento,
      sorriso: 0.35 * rampa(t, anchio.da - 0.2, anchio.da + 0.2) - 0.15 * g + 0.4 * contento,
      orecchie: [E.orecchie[0] + 0.35 * g * (1 - contento * 0.7), E.orecchie[1] + 0.35 * g * (1 - contento * 0.7)],
      pup: 0.54,
    };
  }
  if (i.taglio.n === INDOMANI) {
    // l'aspettava: la sente, la guarda arrivare, gli si alzano le orecchie
    const vede = rampa(i.taglio.u, 0.05, 0.3);
    return { ...E, testaYaw: lerp(-1.0, -0.8, vede), testaPitch: 0.12 + 0.1 * vede, gx: -0.6, gy: 0.4, pena: 0, sorriso: 0.2 + 0.7 * vede, orecchie: [E.orecchie[0], E.orecchie[1]] };
  }
  // fianco a fianco, a guardare il lago; poi guarda lei
  const g = rampa(i.taglio.u, 0.3, 0.62);
  return { ...E, testaYaw: lerp(-1.15, -0.75, g), testaPitch: 0.1 * g, collo: -10, gx: lerp(-0.4, -0.35, g), gy: lerp(0, 0.6, g), pena: 0, sorriso: 0.5 + 0.35 * g, felice: rampa(i.taglio.u, 0.7, 0.88), orecchie: [E.orecchie[0] + 0.05, E.orecchie[1] + 0.05] };
}

/** L'indomani: arriva al passo dal versante dei laghi, e si siede. */
function arriva(i: Istante, t: number) {
  const v = clamp((t - i.taglio.da) / 2.1);
  const fatto = v < 0.7 ? v / 0.85 : (0.7 + (v - 0.7) - ((v - 0.7) * (v - 0.7)) / 0.6) / 0.85;
  const strada = 420 * fatto;
  const x = X_ZARA + 60 - 420 + strada;
  // viene su dall'orlo
  return { x, y: TERRA + 34 * (1 - rampa(fatto, 0, 0.7)), strada, siede: rampa(v, 0.9, 1) };
}

function lei(i: Istante): { x: number; y?: number; posa: PosaZara } {
  const { t } = i;
  const [, , giovane, , , , suo] = i.battute;
  const E = zaraSta(i, [1.2, 3.6, 13.95, 16.9, 18.9]);
  if (i.taglio.n === INDOMANI) {
    const { x, y, strada, siede } = arriva(i, t);
    const yaw = 1.05;
    return {
      x,
      y,
      posa: { ...E, inPiedi: 1 - siede, passo: passoZara(strada / Math.sin(yaw), 0) + 0.001, ampiezza: 1 - rampa(siede, 0, 0.3), yaw: lerp(yaw, 0.7, siede), testaYaw: 0.75, testaPitch: -0.14, gx: 0.4, gy: -0.4, sorriso: 0.5, coda: 0.35 * (1 - siede) },
    };
  }
  if (i.taglio.n === ANCORA) {
    const g = rampa(i.taglio.u, 0.5, 0.78);
    return { x: VICINA, y: TERRA + 26, posa: { ...E, yaw: -0.5, testaYaw: lerp(-0.72, 0.5, g), testaPitch: lerp(-0.02, -0.3, g), gx: lerp(-0.4, 0.4, g), gy: lerp(-0.1, -0.6, g), sorriso: 0.35 + 0.5 * g, felice: 0.6 * rampa(i.taglio.u, 0.78, 0.95), orecchie: [E.orecchie[0], E.orecchie[1]] } };
  }
  if (t < giovane.a + 2.5) {
    // «Sono giovane.»: pelo su, petto avanti, mento alto. Tutta aria
    const g = scatto(t, giovane.da - 0.32, 0.6) * (1 - rampa(t, giovane.a + 0.7, giovane.a + 2.2));
    return {
      x: X_ZARA,
      posa: {
        ...E,
        gonfia: g,
        rabbia: 0.7 * clamp(g),
        coda: g,
        testaYaw: lerp(0.62, 0.5, clamp(g)),
        testaPitch: -0.14 - 0.2 * g,
        gy: lerp(-0.45, -0.2, clamp(g)),
        collo: 0.5 * g,
        sorriso: -0.15 * clamp(g),
        pup: lerp(0.52, 0.42, clamp(g)),
        chiuso: Math.max(E.chiuso, 0.12 * clamp(g)),
      },
    };
  }
  const f = rampa(t, suo.da - 0.4, suo.a + 0.3);
  return { x: X_ZARA, posa: { ...E, testaYaw: 0.52, testaPitch: -0.18, testaRoll: 0.03 + 0.05 * f, gy: -0.45, sorriso: 0.1 + 0.6 * f, felice: 0.3 * rampa(t, suo.a, suo.a + 0.5), pup: 0.52 } };
}

export const regia: Regia = {
  luogo: "soglia",
  cielo: CIELO,
  mondoDa: MONDO + 28,
  tagli: [
    { fino: 4.7, fuoco: "figure" },
    { fino: 7.25, fuoco: "figure" },
    { fino: 12.35, fuoco: "figure" },
    { fino: 14.7, fuoco: "figure" },
    { fino: 17.75, sfuma: 1.2 },
    { fino: 99, sfuma: 1.2 },
  ],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1510, 740, 1.2], a: [1480, 800, 1.36], morbida: true },
        { da: [1120, 860, 1.62], a: [1120, 835, 1.78], morbida: true },
        { da: [1790, 625, 1.38], a: [1810, 615, 1.48] },
        { da: [1120, 845, 1.78], a: [1120, 838, 1.88] },
        { da: [1400, 820, 0.8], a: [1440, 830, 0.86], morbida: true },
        { da: [1480, 850, 0.92], a: [1480, 790, 0.72], morbida: true },
      ]),
      i.mondo,
    ),
  luce: (i) => (i.taglio.n < INDOMANI ? LUCI.giorno : i.taglio.n === INDOMANI ? LUCI.tardoPomeriggio : mescolaLuce(LUCI.tardoPomeriggio, LUCI.tramonto, lerp(0.45, 1, i.taglio.u))),
  // ogni giorno le sue nuvole
  nuvole: (i) => [0, 0, 0, 0, 900, 1900][i.taglio.n],
  attori(i): Attore[] {
    const z = lei(i);
    const r = rocco(X, lui(i));
    const n = i.taglio.n;
    if (n === 1 || n === 3) return [zara(z.x, z.posa, NELL_OMBRA)];
    if (n === 2) return [r];
    if (n < INDOMANI) return [r, zara(z.x, z.posa, NELL_OMBRA)];
    return [r, zara(z.x, z.posa, n === ANCORA ? { y: z.y, bordo: 0.4, ombraAddosso: { x: -500, forza: 0.24 } } : { y: z.y })];
  },
  ombre(i) {
    if (i.taglio.n < INDOMANI) return ombreDeiDue(X, X_ZARA, 1);
    if (i.taglio.n === ANCORA) return ombreDeiDue(X, VICINA, 1);
    return [...ombreDeiDue(X, -900), ...ombraZara(arriva(i, i.q).x, arriva(i, i.q).y)];
  },
  cose: (i) => (i.taglio.n < INDOMANI ? [{ tipo: "ramo", dati: { u: 10, ...RAMO } }] : []),
};
