// La conca senza il molo: ci si mette sopra l'inserto `crollo` (ep05 s12-s13, s19-s21).
import type { Luogo } from "../../motore/contratti";
import { creaMolo } from "../forterocca/comune/molo";

export { ACQUA_BASSA, MAESTRO, MOLO, MURETTO } from "../forterocca/comune/molo";
export const luogo: Luogo = creaMolo({ id: "conca_molo_vuoto", stato: "vuoto" });
