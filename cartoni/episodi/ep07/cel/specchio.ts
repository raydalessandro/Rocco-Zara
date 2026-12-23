// Rocco davanti alla conca gelata: lo stesso posto e la stessa inquadratura in s13 (gira la testa) e in s16 (guarda).
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import { RIVA } from "../../../cel/luoghi/conca_gelata";
import type { Attore, Istante } from "../../../cel/motore/contratti";
import { rocco } from "./comune";

export const SPECCHIO = { x: 3010, y: RIVA.piedi + 30, scala: 0.62, quadro: [2560, 1290, 1.06] } as const;

/** Lui sul bordo, e nel ghiaccio la sua immagine capovolta, quasi netta. */
export const alloSpecchio = (i: Istante, x: number, posa: PosaRocco, scala: number = SPECCHIO.scala, forza = 0.72): Attore =>
  rocco(i, x, SPECCHIO.y, posa, { scala, riflesso: { y: RIVA.orlo, sfuma: 0.12, forza, onda: 0.04 } });
