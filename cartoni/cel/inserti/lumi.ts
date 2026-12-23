// Fuochi che si accendono uno dopo l'altro: le torri delle vedette (ep07), i fuochi di un campo.
// `accesi` 0 → dove.length: quanti ne ardono; la parte dopo la virgola è quello che sta prendendo.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { clamp, liscio } from "../motore/numeri";
import { fiamma } from "../luoghi/forterocca/comune/fuochi";

export interface DatiLumi {
  dove: readonly { x: number; y: number; h: number }[];
  accesi: number;
  /** quanto chiarore butta ognuno, in altezze della fiamma */
  lume?: number;
}
function lumi(pn: Penna, { dove, accesi, lume = 8 }: DatiLumi, f: Fotogramma): void {
  dove.forEach((q, i) => fiamma(pn, f, { ...q, seme: 11 + i * 7, lume, forza: liscio(clamp(accesi - i)) }));
}
export const inserto: Inserto<DatiLumi> = { id: "lumi", disegna: lumi };
