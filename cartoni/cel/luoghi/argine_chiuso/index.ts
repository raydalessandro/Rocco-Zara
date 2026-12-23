// L'argine richiuso, la mattina dopo: le pietre nuove più chiare, il cordoncino nuovo (ep07 s25-s30).
import type { Luogo } from "../../motore/contratti";
import { creaArgine } from "../argine/comune/diga";

export { BRECCIA, DIGA, INCASTRO, TERRA } from "../argine/comune/diga";
export const luogo: Luogo = creaArgine({ id: "argine_chiuso", stato: "chiuso" });
