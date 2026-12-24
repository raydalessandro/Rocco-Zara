// s20 · Applaudita due volte (p.12): Fagotto in alto sul banco grande, l'ombra di Rocco dietro. All'eco si apre fino all'acqua.
import { GRANDE } from "../../../cel/luoghi/orlo_mercato";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, capocorda, detta, fagotto, luceDi, muto, riccio, rocco, tasso, zara } from "./comune";

const SU = GRANDE.y - GRANDE.h! + 14;
const F = { x: GRANDE.x - 60, y: SU };
/** Un salto di gioia, basso: chi applaude. */
const salta = (t: number, da: number, a: number, s: number) => (t > da && t < a ? 26 * Math.abs(Math.sin((t - da) * 6.2 + s)) : 0);
export function festa(i: Istante, da: number, a: number): Attore[] {
  const { t } = i;
  const g = rampa(t, da, da + 0.3) * (1 - rampa(t, a, a + 0.6));
  const S = Math.sin;
  return [
    muto(i, GRANDE.x - 760, 1330, { seme: 1, yaw: 0.9, testaYaw: 0.85, testaPitch: -0.2 - 0.1 * g, sorriso: 0.5 }),
    muto(i, GRANDE.x - 560, 1300, { seme: 4, yaw: 0.8, testaYaw: 0.8, testaPitch: -0.22 - 0.1 * g, sorriso: 0.5 }),
    tasso(i, GRANDE.x - 380, 1400, { ritta: 1, yaw: 0.6, testaYaw: 0.6, testaPitch: -0.25, sorriso: 0.6, bocca: 0.5 * g, mani: [[-60, -150 - 90 * g, 30 + 20 * S(t * 11)], [60, -150 - 90 * g, 30 - 20 * S(t * 11)]] }),
    riccio(i, GRANDE.x + 330, 1420 - salta(t, da, a, 1), { seme: 2, ritta: 1, yaw: -0.5, testaYaw: -0.5, testaPitch: -0.3, sorriso: 0.6 }, { appoggia: true }),
    capocorda(i, GRANDE.x + 150, 1440 - salta(t, da, a, 2), { seme: 5, ritta: 1, yaw: -0.3, testaYaw: -0.3, testaPitch: -0.35, sorriso: 0.6 }, { appoggia: true }),
  ];
}
export const R = { x: GRANDE.x + 860, y: 1400 };
export const Z = { x: GRANDE.x - 1010, y: 1400 };
function attori(i: Istante): Attore[] {
  const { t } = i;
  const eco = detta(i, "Così ogni gioia");
  const sente = rampa(t, eco.da - 1, eco.da - 0.4);
  if (i.taglio.n === 1) {
    const fermo = (x: number, y: number, seme: number, yaw: number): Attore => ({ chi: "stambecco", x, y, posa: { seme, yaw, testaYaw: yaw, resp: Math.sin(i.mondo * 1.5 + seme) } as Attore["posa"] });
    return [fermo(1500, 1290, 1, 2.2), fermo(1830, 1300, 2, 1.9)];
  }
  return [
    fagotto(i, F.x, F.y, { ritta: 1, yaw: lerp(0.1, -0.5, sente), testaYaw: lerp(0.25 * Math.sin(t * 1.3), -0.75, sente), testaPitch: -0.1, coda: 0.9, ciuffo: 0.8, sorpresa: 0.5, orecchie: [0.35 * sente, 0.35 * sente], mani: [[-30, -86, 40], [30, -86, 40]] }, { appoggia: true }),
    rocco(i, R.x, R.y, { testaYaw: -0.85, testaPitch: 0.04, sorriso: 0.4, gx: -0.3 }),
    zara(i, Z.x, Z.y, { yaw: 0.6, testaYaw: 0.7, testaPitch: -0.25, sorriso: 0.45 }),
    ...festa(i, 0.4, 4.6),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s20"),
    cielo: 6,
    mondoDa: 420,
    peso: true,
    terreno: true,
    tagli: [{ fino: 9.2, primoPiano: false }, { fino: 99, luogo: "orlo", primoPiano: false, sfuma: 1.2 }],
    camera: (i) => respiro(perTaglio(i, [{ da: [GRANDE.x + 20, 920, 0.86], a: [GRANDE.x + 20, 895, 0.78], morbida: true }, { da: [2000, 900, 0.8], a: [2060, 780, 0.7], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.35, luccichii: 1 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "tenerezza", su: "un evviva", dopo: 0 }] },
));
