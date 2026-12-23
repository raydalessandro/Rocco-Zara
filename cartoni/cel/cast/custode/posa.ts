// Quello che il Custode sa fare in più degli altri. Tutto facoltativo, tutto lento.
import type { PosaBase } from "../../motore/contratti";

export interface PosaCustode extends PosaBase {
  /** il collo: 0 raccolto sotto il guscio … 1 tutto allungato (0,6) */
  collo?: number;
  /** il respiro che si vede prima di parlare: la gola che si gonfia, 0…1 */
  respiro?: number;
  /** seduto coi due davanti pari, 0…1 (1); da in piedi e in cammino 0 */
  seduto?: number;
  /** il Custode del masso di Rivalba (ep02 p.4), che non è Rèmolo */
  rivalba?: boolean;
}
/** Quanta strada fa in un ciclo di passo, in pixel del mondo di profilo. */
export const FALCATA = 110;
export const passoCustode = (strada: number): number => (strada / FALCATA) * Math.PI * 2;
