// cartoni/cel/cast/cervara/index.ts — Cervara, il vanto delle rive.
//
// Comanda la scheda (saga/bible/comprimari/specchio-di-zara.md, «Morfologia di reference»): più bassa
// di Zara ma più larga di spalla, sabbia fredda a macchie brevi e nitide, basette ampie, coda corta a
// punta nera; IL SEGNO: i ciuffi neri, lunghi e perfetti, con le punte un filo piegate. Occhi
// nocciola-oro dal taglio calmo. Sta dritta e a suo agio; NON si gonfia mai. Il corpo è in ../lince.
import type { Pupazzo } from "../../motore/contratti";
import { type Manto, lince } from "../lince/corpo";
import type { PosaLince } from "../lince/posa";

export type PosaCervara = PosaLince;
const CERVARA: Manto = { pelo: "#c9b18e", chiaro: "#f0e8d8", macchia: "#5b4a3a", nero: "#1f1c18", iride: "#d8b76c", iride2: "#80612a", ciuffi: 1.15, piega: [0.3, 0.42], calma: 0.2, seme: 23, fitte: 46 };

export const pupazzo: Pupazzo<PosaCervara> = { id: "cervara", scala: 1.42, disegna: (pn, posto, posa) => lince(pn, posto, posa, CERVARA) };
