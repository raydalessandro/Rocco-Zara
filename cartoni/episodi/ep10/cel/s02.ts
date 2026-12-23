// s02 · La crepa (p.2): pietra tagliata fino ai bordi e zampe che passano. La crepa è piccola e fuori dal centro: la si deve trovare.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { FALCATA_BUE } from "../../../cel/cast/bue";
import { FALCATA_MULO } from "../../../cel/cast/mulo";
import { EP10 } from "../copione";
import { bestia, gira, guardia, sempre, tempi, zoccoli } from "./comune";

const T = tempi(EP10, "s02");
const fila = (i: Istante, da: number, y: number, n: number, v: number, ogni: number, scala = 1): Attore[] =>
  Array.from({ length: n }, (_, k) => {
    const chi = k % 2 ? "mulo" : "bue";
    return bestia(i, chi, da + k * ogni * Math.sign(v) * -1 + v * i.t, y + 12 * (k % 3), { ...zoccoli(sempre(i.t + k * 0.45, Math.abs(v)), 1.3 * Math.sign(v), k % 2 ? FALCATA_MULO : FALCATA_BUE, scala), seme: k + 1, basto: k % 2, collo: -0.45, testaPitch: 0.15, gy: 0.4 }, { scala });
  });
function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) return [...fila(i, 2900, 1350, 5, 120, 560, 0.86), guardia(i, 3560, 1370, 1, { yaw: -0.8, testaYaw: -0.7, ritta: 1 })];
  if (i.taglio.n === 1) return [...fila(i, 2500, 1310, 5, 130, 640), ...fila(i, 3300, 1720, 2, -150, 1500, 1.15)];
  return [];
}
export const regia: Regia = gira(T, {
  luogo: "anguicorte_porta",
  mondoDa: 45,
  tagli: [{ fino: T.a(0) + 0.15 }, { fino: T.su(1, "fumava") - 0.3, luogo: "anguicorte_mercato", primoPiano: false }, { fino: 99, sfuma: 1.4, luogo: "anguicorte_crepa", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [2350, 1080, 0.82], a: [2450, 900, 0.62], morbida: true },
    { da: [2800, 1330, 1.24], a: [2700, 1350, 1.4], morbida: true },
    { da: [2400, 1080, 0.86], a: [2300, 1110, 0.98], morbida: true },
  ]), i.mondo),
  meteo: () => ({ vento: 0.08, nebbia: 0.25 }),
  attori,
});
