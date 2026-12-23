// Quello che Zara sa fare in più degli altri. Chi cura Zara aggiunge qui, sempre facoltativo.
import type { PosaBase } from "../../motore/contratti";

export interface PosaZara extends PosaBase {
  /** il pelo che si rizza, 0…1 (può superare 1 un attimo) */
  gonfia?: number;
  rabbia?: number;
  sorpresa?: number;
  /** la coda: 0 a riposo, 1 e oltre alta e tesa */
  coda?: number;
  /** si appiattisce a terra */
  schiaccia?: number;
  /** la zampa davanti alzata, 0…1 */
  alza?: number;
}
