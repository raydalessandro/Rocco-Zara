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
  /** si sporge oltre un bordo a guardare giù: petto basso, collo avanti, la coda fa contrappeso */
  sporge?: number;
  /** seduta male: il peso su un'anca, le zampe dietro tutte da una parte, la schiena molle */
  storta?: number;

  // ---- come va: `passo` (radianti) lo dà `passoZara(strada, corsa)`, così le zampe non slittano
  /** 0 cammina … 1 corre */
  corsa?: number;
  /** il passo che non suona, 0…1: il corpo va avanti per primo, la zampa aspetta in aria e poi si posa */
  leggero?: number;
  /** il passo leggero senza andare avanti, 0…1: il peso va e viene, le zampe si posano dov'erano */
  sulPosto?: number;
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
  /** annoda qualcosa a terra davanti a sé (da seduta, anche male): una zampa tiene, l'altra gira. 0…1 */
  annoda?: number;
  /** a che punto è il giro della zampa che lavora, in radianti; fermo, sta ferma */
  giro?: number;
  /** una zampa davanti (dal nostro lato) appoggiata più avanti, a sentire un bordo. 0…1 */
  tocca?: number;
  /** dove sta la zampa che tocca: −1 vicino a sé … 1 lontano. Che cambia piano, la zampa scorre */
  scorre?: number;
  /** il collo: −1 il muso a terra (annusa, guarda la pietra) … 1 ben alto */
  collo?: number;
  /** l'involto di foglie sul fianco, col suo cordino: 1 c'è (default), 0 non lo porta */
  involto?: number;
  /** l'involto slacciato: 1 è a terra davanti a lei (e con `tocca` la zampa ci va sopra), 0 al fianco */
  posato?: number;
}

/** Quanta strada fa in un ciclo di passo, in pixel del mondo di profilo. */
export const FALCATA = { cammino: 205, corsa: 660, leggero: 120 } as const;

/**
 * La fase del passo dopo `strada` pixel. Di tre quarti la strada a schermo è più corta:
 * si divide per |sin(yaw)|. `corsa` e `leggero` devono restare fermi mentre si conta la strada.
 */
export const passoZara = (strada: number, corsa = 0, leggero = 0): number => {
  const va = FALCATA.cammino + (FALCATA.leggero - FALCATA.cammino) * leggero;
  return (strada / (va + (FALCATA.corsa - va) * corsa)) * Math.PI * 2;
};
