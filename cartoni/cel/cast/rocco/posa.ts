// Quello che Rocco sa fare in più degli altri. Chi cura Rocco aggiunge qui, sempre facoltativo.
import type { PosaBase } from "../../motore/contratti";

export interface PosaRocco extends PosaBase {
  /** le sopracciglia in pena, 0…1 */
  pena?: number;
  /** la zampa davanti (quella dal lato che si vede) che si alza (1 = un passo pieno) */
  zampaAlta?: number;
  /** la stessa zampa portata in avanti (px) */
  avanti?: number;
  /** la stessa zampa piegata sulla nocca, 0…1: il gesto della misura */
  nocca?: number;
  /** il collo che si abbassa (px) */
  collo?: number;
  /** si abbassa davanti a guardare qualcosa di piccolo, 0…1: spalle giù, muso verso terra */
  abbassa?: number;
  /** piantato, 0…1: zampe larghe, baricentro basso */
  pianta?: number;
  /** il corpo che si appoggia di lato contro il vento, −1…1 (positivo = verso la sua sinistra) */
  spinta?: number;
  /** il vento su orecchie e coda, −1…1 (positivo = soffia verso destra, a schermo) */
  vento?: number;
  /** ripreso dal basso, 0…1: la camera a terra, lui che torreggia. Vale per il disegno, non per il fondale */
  basso?: number;
  /** la salita sotto le zampe (radianti; positivo = sale davanti a lui) */
  salita?: number;
}
