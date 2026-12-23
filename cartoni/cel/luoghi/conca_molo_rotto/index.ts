// Il molo caduto: mezzo in acqua, col palo maestro coricato e il muretto a sinistra (ep05 s14-s18).
import type { Luogo } from "../../motore/contratti";
import { creaMolo } from "../forterocca/comune/molo";

export { ACQUA_BASSA, MAESTRO, MOLO, MURETTO } from "../forterocca/comune/molo";
export const luogo: Luogo = creaMolo({ id: "conca_molo_rotto", stato: "rotto" });
