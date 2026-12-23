// La Via vuota, col fosso dove lavorano i buoi (ep09 s02, s03, s06, s11).
import type { Luogo } from "../../motore/contratti";
import { creaVia } from "../aperto/comune/via";

export { FOSSO, TERRA } from "../aperto/comune/via";
export const luogo: Luogo = creaVia({ id: "aperto_via" });
