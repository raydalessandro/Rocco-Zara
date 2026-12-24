// s14 · Sei piccola / Sono giovane (p.8): si dicono i nomi. E poi tornano, un giorno e un altro.
import { POSE } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import { type PosaZara, passoZara } from "../../../cel/cast/zara/posa";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { quadro, taglio } from "../../../cel/inquadrature";
import { testaDi } from "../../../cel/inquadrature/teste";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { clamp, lerp, rampa, scatto } from "../../../cel/motore/numeri";
import { tra } from "../../../cel/prove/pose";
import { popola } from "../../../cel/vita";
import { CIELO, MONDO, NELL_OMBRA, RAMO, TERRA, X_ROCCO, X_ZARA, ombraZara, ombreDeiDue, quando, rocco, roccoSta, zara, zaraSta } from "./incontro";
import { luceDi, rigira } from "./rigiro";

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
      testaYaw: lerp(-0.62, 0.9, g) - 0.24 * sbircia * g,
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
  // si ferma un passo prima di lui: i musi non si toccano
  const x = X_ZARA - 70 - 420 + strada;
  // viene su dall'orlo
  return { x, y: TERRA + 34 * (1 - rampa(fatto, 0, 0.7)), strada, siede: rampa(t, i.taglio.da + 1.85, i.taglio.da + 2.7) };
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
        coda: lerp(0, 1, rampa(t, giovane.da - 0.32, giovane.da + 0.4)) * (1 - rampa(t, giovane.a + 0.7, giovane.a + 2.2)),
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

const R = testaDi("rocco", X, TERRA);
const Z = testaDi("zara", X_ZARA, TERRA);
const Q = [
  // si misurano: ognuno al suo bordo, il lago in mezzo; poi lui scende verso di lei
  quadro("diffidenza", [Z, R], { stringe: 1.1 }),
  // si fa grande: la testa in alto, il cielo dietro
  quadro("orgoglio", [Z]),
  // si gira verso il bordo vicino: il vuoto gli resta dietro, dalla parte di lei
  quadro("vergogna", [testaDi("rocco", X, TERRA, { dx: 60 })], { verso: 1 }),
  // in quel vuoto c'è lei
  quadro("tenerezza", [Z, R], { testa: 0.4 }),
  // due giorni, la stessa inquadratura ferma: si accorcia solo la distanza tra loro
  quadro("quiete", [Z, R], { testa: 0.33 }),
  quadro("quiete", [Z, R], { testa: 0.33 }),
];

export const regia: Regia = popola(rigira({
  luogo: "soglia",
  cielo: CIELO,
  mondoDa: MONDO + 28,
  tagli: [taglio(Q[0], 4.7), taglio(Q[1], 7.25), taglio(Q[2], 12.35), taglio(Q[3], 14.7), taglio(Q[4], 17.75, { sfuma: 1.2 }), taglio(Q[5], 99, { sfuma: 1.2 })],
  camera: (i) => respiro(perTaglio(i, Q), i.mondo),
  luce: (i) => (i.taglio.n < INDOMANI ? luceDi("s14")(i) : i.taglio.n === INDOMANI ? LUCI.tardoPomeriggio : mescolaLuce(LUCI.tardoPomeriggio, LUCI.tramonto, lerp(0.45, 1, i.taglio.u))),
  // ogni giorno le sue nuvole
  nuvole: (i) => [0, 0, 0, 0, 900, 1900][i.taglio.n],
  attori(i): Attore[] {
    const z = lei(i);
    const r = rocco(X, lui(i));
    const n = i.taglio.n;
    if (n === 1) return [zara(z.x, z.posa, NELL_OMBRA)];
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
}, [
  { chi: "rocco", gesto: "capisce", su: "Sono giovane", dopo: 0.6, forza: 0.5 },
  { chi: "rocco", gesto: "esita", su: "e girò", dopo: 1 },
  { chi: "zara", gesto: "tenerezza", su: "Zara.", dopo: 0.6 },
]));
