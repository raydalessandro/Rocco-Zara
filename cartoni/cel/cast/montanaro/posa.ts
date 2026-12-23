// Quello che sanno fare gli animali con gli zoccoli: il Montanaro, gli stambecchi, i muli, i giurati.
// Tutto facoltativo, e tutto numeri: si mescola.
import type { PosaBase } from "../../motore/contratti";
import { TAU } from "../../motore/numeri";

/** Un punto del corpo: [x verso la sua sinistra, y in giù (0 = terra), z avanti]. */
export type Punto = readonly [number, number, number];

export interface PosaZoccoli extends PosaBase {
  /** quanto è pieno il passo, 0…1 (1) */
  ampiezza?: number;
  /** −1 il muso a terra … 0 com'è lui … 1 alto */
  collo?: number;
  /** a terra, con le zampe raccolte sotto: 0…1 */
  accucciato?: number;
  /** il corpo inclinato, in radianti: − il muso in su (sale), + in giù (scende) */
  china?: number;
  /** punta i piedi e spinge all'indietro con la schiena: 0…1 (il palo del molo, ep05) */
  spinge?: number;
  /** dove arriva lo zoccolo davanti dal nostro lato. Con `zoccoloSu` 0…1 ci va piano */
  zoccoloA?: Punto;
  zoccoloSu?: number;
  /** l'inchino: giù davanti, una zampa stesa e una piegata, 0…1 */
  inchino?: number;
  triste?: number;
  rabbia?: number;
  sorpresa?: number;
  /** ognuno il suo mantello */
  seme?: number;
}

/** La fase del passo dopo `strada` pixel. `falcata`: pixel per ciclo, sta accanto a ogni pupazzo. */
export const passoDi = (strada: number, falcata: number): number => (strada / falcata) * TAU + 0.001;
