// Quello che Rocco sa fare in più degli altri. Chi cura Rocco aggiunge qui, sempre facoltativo.
import type { PosaBase } from "../../motore/contratti";

export interface PosaRocco extends PosaBase {
  /** le sopracciglia in pena, 0…1 */
  pena?: number;
  /** la zampa davanti che si alza (1 = un passo pieno) */
  zampaAlta?: number;
  /** la zampa davanti portata in avanti (px) */
  avanti?: number;
  /** il collo che si abbassa (px) */
  collo?: number;
}
