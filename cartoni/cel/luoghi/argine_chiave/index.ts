// Le pietre-chiave da vicino: due agganciate, e il vuoto della madre, tagliato come il corno di Rocco (ep07 s03-s04, s11-s12, s18, s22).
import type { Luogo } from "../../motore/contratti";
import { creaParete } from "../argine/comune/parete";

export { AGGANCIO, VUOTO, TERRA } from "../argine/comune/parete";
export const luogo: Luogo = creaParete({ id: "argine_chiave", quale: "chiave" });
