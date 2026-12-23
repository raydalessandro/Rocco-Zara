// Il molo delle conche, intero (ep05 s09-s12).
import type { Luogo } from "../../motore/contratti";
import { creaMolo } from "../forterocca/comune/molo";

export { ACQUA_BASSA, MAESTRO, MOLO, MURETTO } from "../forterocca/comune/molo";
export const luogo: Luogo = creaMolo({ id: "conca_molo", stato: "intero" });
