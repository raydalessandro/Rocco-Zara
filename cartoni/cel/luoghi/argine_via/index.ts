// La Via sotto l'argine, con la breccia laggiù (ep07 s08, s09).
import type { Luogo } from "../../motore/contratti";
import { creaVia } from "../argine/comune/via";

export { LAGGIU, TERRA } from "../argine/comune/via";
export const luogo: Luogo = creaVia({ id: "argine_via", stato: "breccia" });
