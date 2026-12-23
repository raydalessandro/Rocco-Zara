// Quello che le lontre sanno fare in più degli altri. Tutto facoltativo, e tutto numeri: si mescola.
import type { PosaBase } from "../../motore/contratti";

/** Un punto del corpo: [x verso la sua sinistra, y in giù (0 = terra), z avanti]. */
export type Punto = [number, number, number];

export interface PosaLontra extends PosaBase {
  /** 1 ritta sulle zampe di dietro (default) … 0 a quattro zampe */
  ritta?: number;
  /** in acqua, a pancia sotto: `y` è il pelo dell'acqua, sotto non si vede niente. 0 o 1 */
  nuota?: number;
  /** il busto che si piega avanti (radianti): quando tira, quando si china sulla corda */
  china?: number;
  /** dove stanno le zampe davanti: [la destra, la sinistra]. Le danno i gesti in lontra/gesti.ts */
  mani?: [Punto, Punto];
  /** i remi che tiene: dal pugno allo scalmo, uno per zampa (il resto lo disegna la barca) */
  remi?: [[Punto, Punto] | null, [Punto, Punto] | null];
  /** la rete che annoda, appesa tra le zampe, 0…1 */
  rete?: number;
  /** la scaglia di remo tra i denti, 0…1 (ep04) */
  scheggia?: number;
  sorpresa?: number;
  /** ogni lontra ha il suo pelo; Brénta è sempre lei */
  seme?: number;
}
