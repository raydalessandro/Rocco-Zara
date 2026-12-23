// Il molo rifatto, legno chiaro e corde nuove (ep05 s22-s27).
import type { Luogo } from "../../motore/contratti";
import { creaMolo } from "../forterocca/comune/molo";

export { ACQUA_BASSA, MAESTRO, MOLO, MURETTO } from "../forterocca/comune/molo";
export const luogo: Luogo = creaMolo({ id: "conca_molo_nuovo", stato: "nuovo" });
