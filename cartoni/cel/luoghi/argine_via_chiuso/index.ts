// La stessa Via a notte finita: laggiù la diga è richiusa, e non scende più acqua (ep07 s27).
import type { Luogo } from "../../motore/contratti";
import { creaVia } from "../argine/comune/via";

export { LAGGIU, TERRA } from "../argine/comune/via";
export const luogo: Luogo = creaVia({ id: "argine_via_chiuso", stato: "chiuso" });
