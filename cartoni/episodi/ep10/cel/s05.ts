// s05 · Un fascio d'erba (p.5): lei grande da un lato, lui dall'altro, l'erba in mezzo. L'occhio si apre, e sale fino al corno.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { cammina } from "../../../cel/cast/rocco/moto";
import { popola } from "../../../cel/vita";
import { EP10 } from "../copione";
import { POSTI, gira, rocco, tempi, zara, zolla } from "./comune";
import { ASCOLTA } from "./s04";

const T = tempi(EP10, "s05");
const P = { da: -0.6, durata: T.su(0, "piano") + 0.6, passi: 5, yaw: 1.05 };
const F = cammina(99, P);
const POSA = T.su(0, "piano");
const APRE = T.su(1, "aprì") - 0.2;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const m = cammina(t, P);
  const giu = rampa(t, POSA, POSA + 1) - rampa(t, POSA + 1.9, POSA + 3);
  const apre = rampa(t, APRE, APRE + 1.3);
  const sale = rampa(t, APRE + 1.2, APRE + 2.8);
  return [
    zolla(i, POSTI.zolla, 1290, { ...ASCOLTA, testaPitch: lerp(0.3, 0.2, sale), chiuso: 1 - 0.86 * apre, gx: -0.5, gy: lerp(0.8, 0.1, sale), pup: 0.45, resp: 1.6 * Math.sin(t * 1.25) }),
    rocco(i, POSTI.rocco + (m.dx - F.dx) / F.scala, POSTI.y + (m.dy - F.dy) / F.scala, { ...m.posa, testaYaw: lerp(1, 0.75, giu), abbassa: giu, testaPitch: 0.12 + (m.posa.testaPitch ?? 0) + 0.05 * giu, gx: 0.3, gy: lerp(-0.15, 0.6, giu), pup: 0.58, sorriso: 0.12, orecchie: [0.1, 0.1] }, { scala: m.scala / F.scala }),
    zara(i, 1080, 1420, { yaw: 1.05, testaYaw: 0.95, testaPitch: -0.12, gx: 0.3, pup: 0.65 }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "anguicorte_mercato",
  mondoDa: 111,
  tagli: [{ fino: T.a(0) + 0.1 }, { fino: 99, fuoco: "figure", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [2300, 900, 0.64], a: [2380, 900, 0.68], morbida: true },
    { da: [2440, 560, 1.04], a: [2430, 570, 1.12], morbida: true },
  ]), i.mondo),
  meteo: () => ({ vento: 0.06, nebbia: 0.15 }),
  attori,
  // il fascio: lo porta lui, basso, e resta lì
  cose: (i) => (i.t > POSA + 0.8 ? [{ tipo: "fascio_erba", dati: { x: 2380, y: 1410, scala: 1, gira: 0.1 } }] : []),
}), { quanto: 0.6, senza: ["fumo"] });
