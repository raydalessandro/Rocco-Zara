// cartoni/cel/cast/aspide/index.ts — Aspide, il consigliere: cenere, senza disegno, sempre sul punto di dormire.
//
// Comanda la scheda (saga/bible/comprimari/aspide.md, «Morfologia di reference»): più piccolo di Bissa, mezze palpebre,
// una cucitura chiara lungo il labbro. IL SEGNO: la punta della coda si muove appena quando tutto il
// resto è fermo, e scrive nell'aria (`coda`, 1; a 0 è ferma).
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { type PosaSerpe, type Serpe, serpe } from "../biscia/corpo";

export type PosaAspide = PosaSerpe;
export const LUI: Serpe = { pelle: "#6b6761", ventre: "#8d887f", macchie: "#5d5a54", testa: "#625f59", orlo: "#a39c8f", ink: "#1f1d1b", iride: "#b9a26a", iride2: "#5a4b28", fessura: true, grosso: 1, lunga: 0.95, larga: 0.7, zigzag: false };
export const pupazzo: Pupazzo<PosaAspide> = { id: "aspide", scala: 1.4, disegna: (pn: Penna, p: Posto, posa: PosaAspide) => serpe(pn, p, { alzata: 0.45, coda: 1, sorriso: 0, ...posa, chiuso: Math.max(posa.chiuso ?? 0, 0.42) }, LUI) };
