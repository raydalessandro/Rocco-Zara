// Il molo delle conche che si siede in acqua, e poi il cantiere che lo rifà (ep05). Va sopra al
// luogo `conca_molo_vuoto`, piano "dietro". `u` 0 → 1: intero → caduto; agli estremi è uguale a
// `conca_molo` e `conca_molo_rotto`. `fatti` 0 → 1 con `nuovo`: i pezzi rimessi su, uno alla volta.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { dipingiMolo, spruzzi } from "../luoghi/forterocca/comune/molo";

export interface DatiCrollo {
  u?: number;
  nuovo?: boolean;
  fatti?: number;
  /** quanto dura la caduta intera, in secondi: serve agli spruzzi */
  durata?: number;
}
function crollo(pn: Penna, { u = 0, nuovo = false, fatti = 1, durata = 9 }: DatiCrollo, f: Fotogramma): void {
  dipingiMolo(pn.c, f.fondale, u, nuovo, fatti);
  if (u > 0 && u < 1.6) spruzzi(pn, f, u, durata);
}
export const inserto: Inserto<DatiCrollo> = { id: "crollo", disegna: crollo };
