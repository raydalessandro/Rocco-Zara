// La conca ferma, gelata: lo specchio coi fuochi dentro (ep07 s13, s16). Di notte con LUCE_TORCE.
import type { Luogo } from "../../motore/contratti";
import { creaFerma } from "../forterocca/comune/ferma";

export { FUOCHI, RIVA, SALTI } from "../forterocca/comune/ferma";
export const luogo: Luogo = creaFerma({ id: "conca_gelata", gelo: true });
