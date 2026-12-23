// Quello che le linci sanno fare in più degli altri. Le posture e il passo sono quelli di Zara
// (stesso scheletro di gatto): seduta senza niente, `inPiedi`, `acquattata`, `dorme`, `collo`, `coda`…
import type { PosaZara } from "../zara/posa";

export interface PosaLince extends Omit<PosaZara, "involto" | "gonfia" | "schiaccia"> {
  /** i ciuffi delle orecchie: 0 dritti … 1 piegati e spettinati. Cervara li ha sempre un filo piegati */
  ciuffi?: [number, number];
  /** la zampa davanti (dal nostro lato) che va a sistemare il ciuffo, 0…1 */
  zampaAlCiuffo?: number;
  /** seduta male: la schiena molle, la testa bassa, 0…1 (ep03 p.13) */
  male?: number;
  /** malinconica, 0…1: gli occhi scendono verso l'esterno, le macchie sopra salgono verso il centro, la bocca giù un poco */
  triste?: number;
  /** ogni lince ha il suo manto; Cervara è sempre lei */
  seme?: number;
  /** 1 = piccola: testa grande, zampe corte, orecchie grandi (le si dà anche `scala: 0.6`) */
  piccola?: number;
  /** che cosa porta in bocca (ep04): il fratellino per la collottola, o la cesta coi topi d'acqua */
  porta?: "cucciolo" | "cesta";
  /** trema, 0…1 (la piccola davanti ai massi) */
  trema?: number;
}
/** Un poco meno di Zara: la zampa è più corta. */
export { passoZara as passoLince } from "../zara/posa";
