// s09 · Lento, controvento (p.5): le zampe, poi lui che si ferma e gira la testa, sempre dalla stessa parte. E lei che lo guarda.
import { POSE, fermo, ombraSotto } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import { luogo } from "../../../cel/luoghi/soglia_aperto";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { lerp, liscio, rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { ciglia, quando } from "./incontro";
import { VEDETTA, VENTO, inCammino } from "./lontano";
import { ombra, vita, zara } from "./zara_sola";
import { luceDi, rigira } from "./rigiro";

const YAW = -1.15;
const X = 3000;
/** I passi che si sentono finiscono qui (4,4 s di passi da 0,3). */
const FERMO = 4.7;

function lui(i: Istante, t: number): Attore & { posa: PosaRocco } {
  const [, ogni] = i.battute;
  const F = { ...fermo(i.mondo, YAW), vento: 0.7, chiuso: Math.max(0.12, ciglia(i, "rocco", [2.6, 6.0, 11.0])) };
  // la testa se ne va da una parte: il corno non si deve vedere
  const g0 = quando(ogni, "girava");
  const via = rampa(t, g0 - 0.25, g0 + 0.85) * (i.taglio.n === 2 ? 1 : 1 - 0.55 * rampa(t, quando(ogni, "sempre") - 0.5, quando(ogni, "sempre") - 0.05) * (1 - rampa(t, quando(ogni, "sempre"), quando(ogni, "sempre") + 0.7)));
  const posa: PosaRocco = {
    ...F,
    testaYaw: lerp(-1.1, POSE.siGira.testaYaw, via),
    testaPitch: lerp(0.26, POSE.siGira.testaPitch, via),
    gx: lerp(-0.3, -0.7, via),
    gy: 0.3,
    pena: lerp(0.35, 0.95, via),
    sorriso: lerp(0, -0.35, via),
    collo: 22 * via,
    orecchie: [F.orecchie![0] + lerp(0.25, 0.7, via), F.orecchie![1] + lerp(0.25, 0.55, via)],
    pup: 0.48,
  };
  // riparte dove nel copione si sentono di nuovo i passi: 8,7 s su una didascalia 4,9–10,8
  const riparte = lerp(ogni.da - 0.3, ogni.a + 0.3, (8.7 - 4.9) / 5.9);
  if (i.taglio.n === 2) return inCammino(t, { da: riparte, durata: 5.6, passi: 4, yaw: YAW }, X, posa);
  // il cammino finisce a X
  const c = { da: FERMO - 7.4, durata: 7.4, passi: 8, yaw: YAW };
  const fine = inCammino(FERMO, c, 0, {}).x;
  return inCammino(t, c, X - fine, posa);
}

export const regia: Regia = popola(rigira({
  luogo: "soglia_aperto",
  cielo: 3,
  tagli: [
    { fino: 4.45, fuoco: "terra" },
    { fino: 9.55 },
    { fino: 11.85, fuoco: "figure", primoPiano: false },
    { fino: 99, fuoco: "figure", primoPiano: false },
  ],
  camera(i) {
    const { n, u } = i.taglio;
    if (n === 3) return respiro(camTra([VEDETTA.x + 70, VEDETTA.y - 300, 1.75], [VEDETTA.x + 70, VEDETTA.y - 312, 1.9], u), i.mondo);
    const { x, y } = lui(i, i.t);
    // rasoterra accanto alle zampe; poi un passo indietro, e si vede tutto
    if (n === 0) return respiro({ x: x - 70, y: y - lerp(130, 165, liscio(u)), z: lerp(1.6, 1.42, liscio(u)) }, i.mondo);
    if (n === 1) return respiro(camTra([X - 330, y - 380, 0.74], [X - 220, y - 410, 0.86], u, true), i.mondo);
    return respiro(camTra([X - 170, y - 560, 1.5], [X - 220, y - 560, 1.6], u, true), i.mondo);
  },
  // la stessa ora su lui e su lei: si stanno guardando adesso
  luce: luceDi("s09"),
  meteo: () => VENTO,
  attori(i) {
    if (i.taglio.n < 3) return [lui(i, i.t)];
    const E = vita(i, [12.5]);
    const pensa = rampa(i.t, i.taglio.da + 0.5, i.taglio.da + 1.3);
    return [zara(VEDETTA.x, VEDETTA.y, { ...E, yaw: 0.7, testaYaw: 0.62, testaPitch: -0.04, testaRoll: 0.13 * pensa, gx: 0.45, gy: -0.05, pup: 0.56, sorriso: 0.08 })];
  },
  ombre(i) {
    if (i.taglio.n === 3) return ombra(VEDETTA.x, VEDETTA.y);
    const l = lui(i, i.q);
    return ombraSotto(l.x, luogo.terra(l.x), YAW, l.scala);
  },
}, [
  { chi: "rocco", gesto: "imbarazzo", su: "girava la testa", dopo: 0.3 },
  { chi: "zara", gesto: "dubbio", su: "non vuole mostrare", dopo: -0.4 },
]));
