// Quello che s12, s13 e s14 hanno in comune: i due in cima alla Soglia, faccia a faccia.
//
// Vengono dalla prova di 49 secondi, che contava i secondi tutti di fila: `prova`
// riporta il tempo della scena a quel conto. Chi rifà la regia di queste scene
// aggancia le azioni alle battute (i.battute) e può togliere questo file.

import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { PosaZara } from "../../../cel/cast/zara/posa";
import type { Attore, OmbraATerra } from "../../../cel/motore/contratti";
import { batti, lerp, ondeggia } from "../../../cel/motore/numeri";

/** Il secondo della prova in cui comincia ogni scena. */
export const DA = { s12: -0.3, s13: 19.796, s14: 28.123 } as const;

/** Dove poggiano: Zara; Rocco prima e dopo il passo del CRACK. */
export const TERRA = 1190;
export const X_ZARA = 1080;
export const X_ROCCO = { prima: 1955, dopo: 1862 } as const;
/** In certi stacchi uno dei due si sposta, per non restare tagliato dal bordo: si bara, come sul set. */
export const SCOSTA = { zara: -230, rocco: 190 } as const;

/** Rocco fermo che respira, un po' in pena. `t`: secondi della prova. */
export const roccoFermo = (t: number, bocca: number): PosaRocco & { orecchie: [number, number]; chiuso: number } => ({
  yaw: -0.85,
  testaYaw: -0.72,
  testaPitch: 0.16,
  testaRoll: ondeggia(t * 0.6, 2) * 0.02,
  gx: -0.5,
  gy: 0.4,
  sorriso: 0.05,
  pena: 0.45,
  resp: Math.sin(t * 1.9),
  orecchie: [ondeggia(t * 0.9, 1) * 0.08, ondeggia(t * 0.8, 5) * 0.08],
  chiuso: Math.max(0.06, batti(t, [1.6, 4.9, 7.9, 12.6, 13.0, 16.4, 19.3, 24.6, 27.7, 31.0, 32.6, 37.2, 38.4, 40.9, 44.6, 47.2])),
  bocca,
});

/** Zara seduta che guarda in su. */
export const zaraFerma = (t: number, bocca: number): PosaZara & { orecchie: [number, number]; chiuso: number } => ({
  yaw: 0.66,
  testaYaw: 0.62,
  testaPitch: -0.2,
  testaRoll: ondeggia(t * 0.6, 7) * 0.02,
  gx: 0.45,
  gy: -0.5,
  sorriso: 0,
  coda: 0,
  orecchie: [ondeggia(t, 3) * 0.07, ondeggia(t * 1.1, 9) * 0.07],
  chiuso: Math.max(0.05, batti(t, [2.4, 11.9, 13.4, 21.3, 24.6, 28.0, 35.2, 42.75, 44.2, 47.6])),
  bocca,
});

export const rocco = (x: number, posa: PosaRocco): Attore<PosaRocco> => ({ chi: "rocco", x, y: TERRA, posa, bordo: 0.95 });
export const zara = (x: number, posa: PosaZara): Attore<PosaZara> => ({ chi: "zara", x, y: TERRA, posa });

/**
 * Le ombre a terra dei due. `avanza` 0…1: quanto quella di Rocco è arrivata su Zara;
 * `sera` 0…1: quanto si allungano col sole basso.
 */
export const ombreATerra = (xr: number, xz: number, avanza = 0, sera = 0): OmbraATerra[] => [
  { x: xr - lerp(120, 330, avanza) - sera * 120, y: 1212, a: lerp(430, 640, avanza) + sera * 160, b: 62, forza: 0.62 },
  { x: xr + 30, y: 1200, a: 300, b: 34, forza: 0.5 },
  { x: xz - 90 - sera * 130, y: 1206, a: 270 + sera * 140, b: 38, forza: 0.6 },
  { x: xz + 10, y: 1196, a: 150, b: 20, forza: 0.5 },
];
