// L'argine con la breccia aperta (ep07). `meteo.piena`: 0 un filo d'acqua che canta, 1 la piena.
// Di notte si accendono le torce: girare con LUCE_TORCE; di giorno, col gelo, LUCE_GELO.
import type { Luogo } from "../../motore/contratti";
import { creaArgine } from "./comune/diga";

export { BRECCIA, DIGA, INCASTRO, TERRA, TORCE } from "./comune/diga";
export const luogo: Luogo = creaArgine({ id: "argine", stato: "breccia" });
