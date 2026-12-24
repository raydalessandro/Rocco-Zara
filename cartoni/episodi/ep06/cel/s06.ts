// s06 · Tre sacche (p.3): dall'alto, uguali, si incrociano e si scambiano. Una manda un lampo; poi nessuno sa più quale.
import { lerp, rampa } from "../../../cel/motore/numeri";
import { SACCHE } from "../../../cel/luoghi/orlo_piombo";
import { recita } from "../../../cel/recitazione";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, luceDi, sacco } from "./comune";

type P = readonly [number, number];
/** Le strade: partono insieme da sinistra, si incrociano in mezzo, finiscono dove le trova s11. */
const STRADE: readonly (readonly P[])[] = [
  [[420, 1000], [1000, 1240], [1720, 760], [1560, 940], [1190, 700]],
  [[300, 1040], [1180, 830], [1500, 1180], [2100, 1020], [2420, 760]],
  [[380, 1120], [900, 940], [1640, 1010], [1900, 1300], [1560, 1176]],
];
const FINE = 5.6;
function dove(k: number, t: number): { x: number; y: number; gira: number } {
  const u = (1 - (1 - Math.min(1, Math.max(0, t / FINE))) ** 1.7) * 4;
  const n = Math.min(3, Math.floor(u));
  const s = STRADE[k];
  const q = [s[Math.max(0, n - 1)], s[n], s[n + 1], s[Math.min(4, n + 2)]];
  const f = u - n;
  const curva = (j: 0 | 1) => 0.5 * (2 * q[1][j] + (q[2][j] - q[0][j]) * f + (2 * q[0][j] - 5 * q[1][j] + 4 * q[2][j] - q[3][j]) * f * f + (3 * q[1][j] - q[0][j] - 3 * q[2][j] + q[3][j]) * f ** 3);
  return { x: curva(0), y: curva(1), gira: u * 2.6 * (k === 1 ? 1 : -1) };
}
const GENTE = [[900, 860, 0.4, 1], [1330, 960, 2.6, 2], [1840, 1090, -0.8, 3], [2160, 820, 3, 4], [2560, 1130, 2.2, 5], [1060, 1360, -1.2, 6], [2000, 1440, -1.8, 7]] as const;
export const regia: Regia = recita(
  {
    luogo: "orlo_piombo",
    ...luceDi("s06"),
    cielo: 1,
    mondoDa: 120,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: () => ({ x: 1700, y: 1000, z: 0.8 }),
    meteo: () => ({ vento: 0.15 }),
    attori: (): Attore[] => [],
    cose: (i: Istante): Cosa[] => {
      const { t } = i;
      const q = alla(i, "Una prese il sole");
      const u = (t - q - 0.4) / 1.3;
      return [
        // chi c'è si tira indietro mentre passano
        ...GENTE.map(([x, y, gira, seme], n): Cosa => { const k = rampa(t, 0.6 + n * 0.35, 1.1 + n * 0.35); return { tipo: "pedina", piano: "davanti", dati: { chi: "gente", x: x - Math.cos(gira) * 34 * k, y: y - Math.sin(gira) * 34 * k, gira: lerp(gira, gira + 0.25, k), seme } }; }),
        ...SACCHE.map((_, k): Cosa => { const p = dove(k, t); return sacco(p.x, p.y, { gira: p.gira, scala: 0.78, dallalto: true, lampo: k === 1 && u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0 }); }),
      ];
    },
  },
  {},
);
