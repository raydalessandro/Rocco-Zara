// Il cerchietto storto che si incide: `fatto` 0 → 1 (ep09 s08, s21). Dov'è già inciso lo dipinge il luogo.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { cerchietto } from "../luoghi/aperto/comune/cerchietto";

export interface DatiCerchietto {
  x: number;
  y: number;
  R: number;
  fatto: number;
  schiaccia?: number;
}
export const inserto: Inserto<DatiCerchietto> = { id: "cerchietto", disegna: (pn: Penna, d: DatiCerchietto, f: Fotogramma) => cerchietto(pn.c, f.fondale, { ...d, nuovo: true }) };
