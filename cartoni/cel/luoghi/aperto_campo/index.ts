// Il campo della carovana attorno al fuoco (ep09 s07, s16, s17, s19). Di notte con LUCE_TORCE;
// `meteo.piena` da 0 a 1 porta il fuoco alle braci.
import type { Luogo } from "../../motore/contratti";
import { creaVia } from "../aperto/comune/via";

export { CARICHI, FUOCO, TERRA } from "../aperto/comune/via";
export const luogo: Luogo = creaVia({ id: "aperto_campo", campo: true, carichi: true });
