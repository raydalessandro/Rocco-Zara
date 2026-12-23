// cartoni/cel/cast/brenta/index.ts — Brénta, la lontra barcaiola.
//
// Comanda la scheda (saga/bible/comprimari/traghettatrice-delle-rive.md, «Morfologia di
// reference»): bruno scuro bagnato, gola e petto crema; IL SEGNO: le vibrisse più lunghe del
// normale, piegate tutte da una parte, e le palmature rigate dalla corda; la cicatrice da amo sul
// muso; gli occhi castani che ridono, con la ruga di chi guarda controluce. Le zampe SEMPRE in
// opera: i gesti sono in ../lontra/gesti.ts, il corpo in ../lontra/corpo.ts.
import type { Pupazzo } from "../../motore/contratti";
import { type Mantello, lontra } from "../lontra/corpo";
import type { PosaLontra } from "../lontra/posa";

export type PosaBrenta = PosaLontra;
const BRENTA: Mantello = { pelo: "#4a382a", gola: "#d9c9a6", iride: "#b07a3c", iride2: "#54331a", brenta: true };

export const pupazzo: Pupazzo<PosaBrenta> = { id: "brenta", scala: 1.45, disegna: (pn, posto, posa) => lontra(pn, posto, posa, BRENTA) };
