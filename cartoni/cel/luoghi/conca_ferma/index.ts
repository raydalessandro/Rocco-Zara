// La conca ferma, d'autunno: qui Rocco fa saltare il sassolino (ep05 s25).
import type { Luogo } from "../../motore/contratti";
import { creaFerma } from "../forterocca/comune/ferma";

export { FUOCHI, RIVA, SALTI } from "../forterocca/comune/ferma";
export const luogo: Luogo = creaFerma({ id: "conca_ferma", gelo: false });
