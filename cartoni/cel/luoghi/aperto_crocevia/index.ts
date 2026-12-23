// Il crocevia, coi tre carichi in fila: il terzo è quello delle corde (ep09 s04, s05).
import type { Luogo } from "../../motore/contratti";
import { creaVia } from "../aperto/comune/via";

export { CARICHI, TERRA } from "../aperto/comune/via";
export const luogo: Luogo = creaVia({ id: "aperto_crocevia", crocevia: true, carichi: true });
