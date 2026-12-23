// Quello che Cècca sa fare in più degli altri. Tutto facoltativo.
import type { PosaBase } from "../../motore/contratti";

export interface PosaCecca extends PosaBase {
  /** il corpo: 0 petto alto, 1 tutta in avanti, in orizzontale (il volo) */
  busto?: number;
  /** si accuccia sulle zampe, 0…1: la carica prima di un salto */
  giu?: number;
  /** le ali: 0 chiuse, 1 aperte */
  ali?: number;
  /** dove sta l'ala nel battito: −1 tutta giù, 1 tutta su (la dà `battito`) */
  colpo?: number;
  /** la coda: 0 in linea col corpo, 1 alzata */
  coda?: number;
  /** le timoniere che si aprono, 0…1 */
  ventaglio?: number;
  /** le penne della testa che si rizzano, 0…1 */
  cresta?: number;
  /** le zampe raccolte sotto la pancia, 0…1 (in volo) */
  raccolte?: number;
  /** il corpo piegato di lato in virata (radianti) */
  rollio?: number;
  /** l'occhio che si stringe: la spia che ha visto qualcosa, 0…1 */
  furba?: number;
  sorpresa?: number;
  /** ha qualcosa che brilla nel becco, 0 o 1 */
  preda?: number;
  /** quale luccichio ha infilato nel petto (0…3): la scheda ne vuole uno diverso ogni volta */
  tesoro?: number;
}
