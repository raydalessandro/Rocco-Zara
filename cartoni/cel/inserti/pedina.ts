// Le figure a piombo per `orlo_piombo` (ep06 s11): le stesse di `dallalto`, con l'ombra lunga del mattino che
// hanno lì le tende e le ceste. Con `gira` 0 guardano a destra.
import type { Inserto, Penna } from "../motore/contratti";
import { OMBRA } from "../luoghi/orlo_piombo";
import { type ChiAlto, daSopra } from "./dallalto";

export interface DatiPedina {
  chi: ChiAlto;
  x: number;
  y: number;
  gira?: number;
  scala?: number;
  seme?: number;
}
/** Quanto è alto ognuno, e quindi quanto è lunga la sua ombra. */
const ALTI: Record<ChiAlto, number> = { rocco: 0.95, zolla: 1.2, zara: 0.45, cecca: 0.25, biscia: 0.1, gente: 0.6 };
function pedina(pn: Penna, d: DatiPedina): void {
  const k = ALTI[d.chi] * (d.scala ?? 1);
  daSopra(pn, d, [OMBRA[0] * k, OMBRA[1] * k]);
}
export const inserto: Inserto<DatiPedina> = { id: "pedina", disegna: pedina };
