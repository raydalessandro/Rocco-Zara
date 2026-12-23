// Quello che la marmotta sa fare in più degli altri. Tutto facoltativo.
import type { PosaBase } from "../../motore/contratti";

export interface PosaMarmotta extends PosaBase {
  /** 0 a quattro zampe, 1 ritta di guardia */
  ritta?: number;
  /** il fischio: la bocca aperta, il collo teso, gli occhi stretti, 0…1 */
  fischio?: number;
  sorpresa?: number;
}
