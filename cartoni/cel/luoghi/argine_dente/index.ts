// Il dente del forestiero: l'uncino rimasto nella pietra madre, murato attorno, col cordoncino nuovo (ep07 s28).
import type { Luogo } from "../../motore/contratti";
import { creaParete } from "../argine/comune/parete";

export { AGGANCIO, VUOTO, TERRA } from "../argine/comune/parete";
export const luogo: Luogo = creaParete({ id: "argine_dente", quale: "dente" });
