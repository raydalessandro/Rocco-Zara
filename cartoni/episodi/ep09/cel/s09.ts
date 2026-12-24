// s09 · Sotto il conto (p.6): righe, e righe, e righe. Rocco passa sotto; solo l'occhio resta indietro.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { CONTO, SEGNO } from "../../../cel/luoghi/abbeveratoio";
import { popola } from "../../../cel/vita";
import { EP09 } from "../copione";
import { alPasso, gira, marcia, rocco, sempre, tempi, zara } from "./comune";

const T = tempi(EP09, "s09");
const PASSA = T.a(0) + 0.15;
function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) return [];
  const m = marcia(i.t - PASSA, 8, 1650, 1500);
  const resta = rampa(i.t, PASSA + 0.8, PASSA + 2.6);
  const z = sempre(i.t - PASSA, 160);
  return [
    rocco(i, m.x, m.y, { ...m.posa, testaPitch: 0.3, testaYaw: 1.3, gx: lerp(0.2, -0.95, resta), gy: lerp(0.2, -0.05, resta), pena: 0.55, sorriso: -0.25, orecchie: [0.45, 0.45] }, { scala: m.scala }),
    zara(i, 180 + z.d, 1530, { ...alPasso(z, 1.25), testaPitch: -0.1, gx: 0.3, gy: -0.3, orecchie: [0.3, 0.3], sorriso: -0.15 }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "abbeveratoio",
  mondoDa: 236,
  cielo: 3,
  tagli: [{ fino: PASSA, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [SEGNO.x, SEGNO.y - 30, 1.8], a: [SEGNO.x, (CONTO.alto + CONTO.basso) / 2 - 10, 1.24], morbida: true },
    { da: [2080, 900, 0.8], a: [2450, 890, 0.84], morbida: true },
  ]), i.mondo),
  attori,
}, { vita: { rocco: 0.5 } }), { quanto: 0.35 });
