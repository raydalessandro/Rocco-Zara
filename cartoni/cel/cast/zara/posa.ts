// Quello che Zara sa fare in più degli altri. Sempre facoltativo, sempre numeri: così tra due
// pose si passa mescolandole (`tra`, `sfila`), e un quarto di seduta è una che si sta sedendo.
import type { PosaBase } from "../../motore/contratti";

export interface PosaZara extends PosaBase {
  // ---- come sta: senza niente è seduta; ognuno 0…1, e si mescolano
  /** in piedi sulle quattro zampe (serve anche per camminare e correre) */
  inPiedi?: number;
  /** bassa, la pancia a terra, i gomiti in su */
  acquattata?: number;
  /** accucciata a ciambella che dorme (gli occhi si chiudono da soli) */
  dorme?: number;

  // ---- come va: `passo` (radianti) lo dà `passoZara(strada, corsa)`, così le zampe non slittano
  /** 0 cammina … 1 corre */
  corsa?: number;
  /** quanto è pieno il passo, 0…1 (1): scende a 0 per fermarsi con le zampe sotto */
  ampiezza?: number;
  /** punta le zampe davanti e si siede sul peso: la frenata, 0…1 */
  frena?: number;

  // ---- che cosa prova
  /** il pelo che si rizza, 0…1 (può superare 1 un attimo) */
  gonfia?: number;
  rabbia?: number;
  sorpresa?: number;
  /** la coda: 0 a riposo (da seduta avvolta alle zampe), 1 e oltre alta e tesa */
  coda?: number;
  /** si appiattisce a terra */
  schiaccia?: number;
  /** la zampa davanti alzata (quella dal nostro lato), 0…1 */
  alza?: number;
  /** il collo: −1 il muso a terra (annusa, guarda la pietra) … 1 ben alto */
  collo?: number;
  /** l'involto di foglie sul fianco, col suo cordino: 1 c'è (default), 0 non lo porta */
  involto?: number;
}

/** Quanta strada fa in un ciclo di passo, in pixel del mondo di profilo. */
export const FALCATA = { cammino: 205, corsa: 660 } as const;

/**
 * La fase del passo dopo `strada` pixel. Di tre quarti la strada a schermo è più corta:
 * si divide per |sin(yaw)|. `corsa` deve restare ferma mentre si conta la strada.
 */
export const passoZara = (strada: number, corsa = 0): number =>
  (strada / (FALCATA.cammino + (FALCATA.corsa - FALCATA.cammino) * corsa)) * Math.PI * 2;
