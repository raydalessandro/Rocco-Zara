// cartoni/cel/cast/stambecco/index.ts — gli stambecchi della cresta (ep06 s08): quelli che non si voltano mai
// al primo colpo. Più snelli e più giovani del Montanaro, le corna più corte e gli anelli leggeri. `seme` li cambia.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { dado, mix } from "../../motore/numeri";
import { type Corna, corno } from "../montanaro/corna";
import { type RazzaZoccoli, falcata, zoccoli } from "../montanaro/corpo";
import { STAMBECCO, barba } from "../montanaro/index";
import type { PosaZoccoli } from "../montanaro/posa";

export type PosaStambecco = PosaZoccoli;
export const razza = (seme: number): RazzaZoccoli => {
  const r = dado(seme * 131 + 7);
  const CORNA: Corna = { lunghe: 0.72 + r() * 0.2, grosse: 0.92, anelli: 7, scuro: 0, segno: 0.7, colore: "#8e7d66", ombra: "rgba(74,60,48,.4)" };
  return { ...STAMBECCO, scala: 1.62, pelo: mix("#97836a", "#84705a", r()), faccia: "#a3917a", iride: "#b08a4a", iride2: "#5a4020", palpebra: 0.06, occhio: 1.05, grosso: 0.98, zampa: 1.12, gamba: 128, colloGrosso: 1, colloVia: 0.6, segni: undefined, segnoTesta: undefined, corno: (pn, H, w, d) => corno(pn, H, w, d, CORNA), barba: barba(0.45, "#7a6a57", "#2c251f") };
};
export const FALCATA_STAMBECCO = falcata(razza(1));
export const pupazzo: Pupazzo<PosaStambecco> = { id: "stambecco", scala: 1.62, disegna: (pn: Penna, posto: Posto, posa: PosaStambecco) => zoccoli(pn, posto, posa, razza(posa.seme ?? 1)) };
