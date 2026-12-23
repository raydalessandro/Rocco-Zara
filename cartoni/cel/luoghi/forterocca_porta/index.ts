// La porta della Conca, da fuori: ci si arriva dalla Via (ep05 s03-s04, s19; ep08 s01, s03, s25).
import type { Luogo } from "../../motore/contratti";
import { creaPorta } from "../forterocca/comune/porta";

export { FINESTRE, SOLCO, TERRA, VANO } from "../forterocca/comune/porta";
export const luogo: Luogo = creaPorta({ id: "forterocca_porta", dentro: false });
