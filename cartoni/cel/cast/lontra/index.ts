// cartoni/cel/cast/lontra/index.ts — una lontra qualunque della Gente delle Rive (ep04: «le lontre in acqua»).
import type { Pupazzo } from "../../motore/contratti";
import { dado, mix } from "../../motore/numeri";
import { type Mantello, lontra } from "./corpo";
import type { PosaLontra } from "./posa";

/** Ogni seme il suo pelo: dal bruno caldo al bruno grigio. */
function mantello(seme: number): Mantello {
  const d = dado(seme + 41);
  return { pelo: mix(mix("#4a382a", "#6b4f38", d()), "#575049", d() * 0.6), gola: mix("#d9c9a6", "#e4dccb", d()), iride: "#a9793f", iride2: "#4a2f1a", brenta: false };
}

export const pupazzo: Pupazzo<PosaLontra> = { id: "lontra", scala: 1.3, disegna: (pn, posto, posa) => lontra(pn, posto, posa, mantello(posa.seme ?? 0)) };
