// La porta della Conca, da dentro: oltre l'arco c'è la valle (ep05 s06).
import type { Luogo } from "../../motore/contratti";
import { creaPorta } from "../forterocca/comune/porta";

export { FINESTRE, SOLCO, TERRA, VANO } from "../forterocca/comune/porta";
export const luogo: Luogo = creaPorta({ id: "forterocca_dentro", dentro: true });
