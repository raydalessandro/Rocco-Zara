// s20 · C'è (p.18): la fila esce dal quadro. Lei è ferma, piccola, nel primo sole, sotto la porta.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { FALCATA_MERCANTE } from "../../../cel/cast/mercante";
import { FALCATA_MULO } from "../../../cel/cast/mulo";
import { VANO } from "../../../cel/luoghi/anguicorte_porta";
import { EP10 } from "../copione";
import { alPasso, bestia, gira, marcia, rocco, sempre, tempi, va, zara, zoccoli, zolla } from "./comune";

const T = tempi(EP10, "s20");
const V = 150;
const RIPARTE = T.a(2) - 1.6;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const z = sempre(t, V);
  const lei = zolla(i, VANO.x - 150, 1240, { yaw: 0.8, testaYaw: 0.75, collo: -0.2, testaPitch: 0.1, chiuso: 0.08, gx: 0.3, gy: 0.2, sorriso: 0.25, pup: 0.55 }, { scala: 0.62 });
  if (i.taglio.n === 1) return [lei];
  const volta = rampa(t, 0.4, 1.4) - rampa(t, RIPARTE, RIPARTE + 1);
  const m = marcia(t - RIPARTE - 0.6, 9, 0, 0);
  const via = t > RIPARTE + 0.6;
  const fermo = { yaw: 1.2, testaYaw: lerp(1.2, -0.35, volta), testaPitch: 0.02, gx: -0.5 * volta, gy: -0.1, orecchie: [0.05, 0.05] as [number, number] };
  const w = va(t, RIPARTE + 0.2, 6, 900);
  return [
    lei,
    bestia(i, "mercante", 3900 + V * t, 1350, { ...zoccoli(z, 1.2, FALCATA_MERCANTE), carico: 1 }),
    bestia(i, "mulo", 4500 + V * t, 1340, { ...zoccoli(z, 1.2, FALCATA_MULO), seme: 1, basto: 1 }),
    rocco(i, 3350 + (via ? m.x : 0), 1430 + (via ? m.y : 0), { ...(via ? m.posa : {}), ...(via ? { testaYaw: lerp(1.35, -0.35, volta) } : fermo), sorriso: lerp(0, 0.45, rampa(t, T.a(1), T.a(1) + 1)), pena: 0.25, pup: 0.6 }, { scala: via ? m.scala : 1 }),
    zara(i, 2900 + w.d, 1470, { ...(w.d > 0 ? alPasso(w, 1.2) : { inPiedi: 1, ampiezza: 0, yaw: 1.2, testaYaw: 1 }), testaYaw: lerp(1.05, -0.5, volta), sorriso: 0.3 * rampa(t, T.a(1), T.a(1) + 1), pup: 0.62 }),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "anguicorte_porta",
  mondoDa: 390,
  tagli: [{ fino: T.a(0) + 0.15 }, { fino: T.a(1) + 0.4, primoPiano: false }, { fino: 99 }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [3350, 900, 0.7], a: [3250, 890, 0.78], morbida: true },
    { da: [2520, 900, 0.95], a: [2510, 890, 1.02], morbida: true },
    { da: [3080, 900, 0.68], a: [2900, 900, 0.62], morbida: true },
  ]), i.mondo),
  meteo: () => ({ vento: 0.1 }),
  attori,
});
