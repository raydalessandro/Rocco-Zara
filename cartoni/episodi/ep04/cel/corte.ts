// Le Coppelle all'alba lavata (s24-s27): chi c'è attorno alla pietra, e come ci si sta. Le conche sono piene.
import type { Istante } from "../../../cel/motore/contratti";
import { type Attore, linceFerma, roccoFermo, zaraFerma } from "./comune";

/** Dove poggiano le zampe attorno alla pietra grande. */
export const Y = 1236;
export const POSTI = { rocco: 3170, zara: 2640, custode: 1960, brenta: 1500, cervara: 960 } as const;

/** Rocco dopo la notte: il fango gli è rimasto addosso, asciutto. */
export const rocco = (i: Istante, x: number = POSTI.rocco): Attore => ({ chi: "rocco", x, y: Y - 14, posa: { ...roccoFermo(i, -1, [2.3, 6.8]), fango: 0.45, pena: 0.15, gy: 0.3 } });
export const zara = (i: Istante, x: number = POSTI.zara): Attore => ({ chi: "zara", x, y: Y + 22, posa: { ...zaraFerma(i, -1, [3.1, 8.2]), inPiedi: 0, coda: 0, yaw: -0.65, testaYaw: -0.7 } });
export const cervara = (i: Istante, x: number = POSTI.cervara): Attore => ({ chi: "cervara", x, y: Y, posa: { ...linceFerma(i, 1, 0, [2.8, 7.4]), bagnato: 0.4 } });
