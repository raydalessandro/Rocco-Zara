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
  /** seduto come un cane, 0…1: il sedere a terra, le zampe davanti dritte */
  siede?: number;
  /** in ginocchio davanti, 0…1: i polsi a terra, il sedere su */
  ginocchio?: number;
  /** sdraiato sulla pancia, 0…1: le zampe piegate sotto */
  sdraiato?: number;
  /** la zampa davanti che si vede tesa avanti e in su, col palmo che si offre, 0…1 */
  tesa?: number;
  /** la zampa di dietro che si vede portata indietro (px), e quanto è alzata mentre ci va (px) */
  arretra?: number;
  arretraAlta?: number;
  /** il tronco spinto indietro sulle zampe ferme (px): un urto che incassa */
  scossa?: number;
  /** il tremito della fatica o del freddo, 0…1: i ginocchi, un poco la testa. Va bene anche camminando */
  trema?: number;
  /** Rocco da piccolo, 0…1: metà taglia, la testa più grande, il primo corno appena spuntato */
  cucciolo?: number;
  /** le zampe strette sotto di sé, 0…1: quando lo spazio è poco (la barca) */
  raccolto?: number;
  /** l'altezza su cui poggia la zampa davanti che si vede (px): il bordo di una barca, un gradino */
  gradino?: number;
  /** la nuvoletta del fiato, 0…1: 0 niente, poi esce, si allarga e a 1 è svanita */
  fiato?: number;
  /** l'acqua in cui sta: quanto è alta da dove poggia (px). Sotto non si vede: lì c'è l'acqua del luogo */
  acqua?: number;
  /** la corrente che gli sbatte addosso, −1…1 (positivo = sul suo fianco sinistro) */
  corrente?: number;
  /** la brina addosso, 0…1: schiena, muso, ciglia */
  brina?: number;
  /** avvolto nelle pelli: 1 = le ha addosso (non si mescola, o ci sono o no) */
  pelli?: number;
  /** il vapore che gli sale dalla schiena nel freddo, 0…1 */
  fumo?: number;
  /** la polvere e le schegge della pietra madre sul corno, 0…1. Il corno è intero: nella prosa non si rompe mai */
  pietra?: number;
  /** coperto di fango, 0…1: sale dalle zampe alla schiena */
  fango?: number;
}
