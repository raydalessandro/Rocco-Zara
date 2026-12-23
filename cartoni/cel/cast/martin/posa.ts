// Quello che il martin pescatore sa fare in più degli altri. Tutto facoltativo.
import type { PosaBase } from "../../motore/contratti";

export interface PosaMartin extends PosaBase {
  /** 0 posato, petto alto; 1 disteso in volo */
  busto?: number;
  /** la picchiata: 0 in piano, 1 a capofitto, con le ali strette */
  tuffo?: number;
  ali?: number;
  /** −1 ala giù … 1 su (`battito` in cast/cecca/ali.ts) */
  colpo?: number;
  raccolte?: number;
  rollio?: number;
}
