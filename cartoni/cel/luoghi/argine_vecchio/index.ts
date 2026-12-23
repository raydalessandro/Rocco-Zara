// L'argine vecchio: i danni col nome, un morso e un'unghiata, ognuno col suo cordoncino (ep07 s05).
import type { Luogo } from "../../motore/contratti";
import { creaParete } from "../argine/comune/parete";

export { MORSO, UNGHIATA, TERRA } from "../argine/comune/parete";
export const luogo: Luogo = creaParete({ id: "argine_vecchio", quale: "vecchio" });
