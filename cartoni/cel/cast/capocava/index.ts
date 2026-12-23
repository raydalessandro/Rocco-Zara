// cartoni/cel/cast/capocava/index.ts — il capocava (ep07 s11 e s28): un tasso vecchio, spettinato e pieno
// di calce. È tutto quello che il tasso impeccabile non è. Le dita sul segno: `mani`.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import type { PosaTozzo } from "../orso/posa";
import { tozzo } from "../orso/corpo";
import { razzaTasso } from "../tasso/razza";

export type PosaCapocava = PosaTozzo;
export const LUI = razzaTasso({ pelo: "#8d7f6d", schiena: "#776957", nero: "#4a4038", bianco: "#ddd2bd", impeccabile: false, unghie: "#8f8371", calce: "#dcd5c6" });

export const pupazzo: Pupazzo<PosaCapocava> = { id: "capocava", scala: 1.5, disegna: (pn: Penna, posto: Posto, posa: PosaCapocava) => tozzo(pn, posto, posa, LUI) };
