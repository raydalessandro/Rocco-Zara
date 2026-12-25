// cartoni/cel/solido/persona/posa.ts — com'è fatta una persona, com'è vestita, e in che posa sta. Solo dati.

import type { V3 } from "../vet";

/** Le misure, in frazioni dell'altezza; `alto` è l'altezza in metri. */
export interface Misure {
  alto: number;
  /** mezza larghezza del viso: è l'unità con cui si misura tutta la testa */
  viso: number;
  /** a che altezza stanno mento, spalle, vita, orlo dei calzoni */
  mento: number;
  spalle: number;
  vita: number;
  orlo: number;
  /** quanto stanno larghe le spalle (dal centro), e quanto è pieno il corpo (1) */
  larghe: number;
  pieno: number;
  /** il viso: quanto è tondo (0 affilato … 1 pieno), dove stanno gli occhi (dal centro) e quanto sono grandi (1) */
  tondo: number;
  occhi: { x: number; grandi: number };
}
/** I colori di una persona (esadecimali). */
export interface Tinte {
  pelle: string;
  capelli: string;
  maglia: string;
  calzoni: string;
  scarpe: string;
  suola: string;
  lacci: string;
  fazzoletto: string;
  mantella: string;
  fodera: string;
  orlo?: string;
  iride: string;
  gote: string;
  lentiggini: number;
}
export interface Persona {
  id: string;
  misure: Misure;
  tinte: Tinte;
  /** il seme dei ciuffi: ognuno ha la sua testa */
  ciuffi: number;
  /** la mantella: fin dove scende (frazione dell'altezza), e se la chiude una spilla (altrimenti il fazzoletto sta sopra) */
  cade: number;
  spilla?: boolean;
}

/** La faccia: gli stessi nomi di PosaBase (motore/contratti.ts), dove il significato è lo stesso. */
export interface Viso {
  gx?: number;
  gy?: number;
  chiuso?: number;
  pup?: number;
  bocca?: number;
  sorriso?: number;
  felice?: number;
  /** [la sua sinistra, la sua destra]: −1 giù … 1 su */
  ciglio?: readonly [number, number];
  /** le sopracciglia: −1 in pena (su al centro) … 1 aggrottate (giù al centro) */
  cruccio?: number;
  strizza?: number;
}
export interface Braccio {
  /** il braccio in avanti e in fuori, il gomito piegato, il gomito girato verso il corpo (radianti) */
  avanti?: number;
  fuori?: number;
  gomito?: number;
  dentro?: number;
  /** la mano chiusa: 0 aperta … 1 pugno */
  pugno?: number;
  /** oppure: dove deve arrivare il polso, nello spazio della persona (metri) */
  mano?: V3;
}
/** Dove sta la caviglia, nello spazio della persona (metri dal suolo di riferimento), e com'è girato il piede. */
export interface Piede {
  a: V3;
  /** punta in giù (+) o tallone in giù (−) */
  punta?: number;
  yaw?: number;
}
export interface PosaPersona {
  /** il bacino: quanto scende, quanto va di lato e in avanti (metri), quanto gira e pende */
  giu?: number;
  lato?: number;
  avanti?: number;
  bacino?: number;
  pende?: number;
  /** il busto rispetto al bacino: piegato in avanti, girato, inclinato di lato */
  piega?: number;
  torce?: number;
  inclina?: number;
  /** la testa rispetto al busto */
  testaYaw?: number;
  testaPitch?: number;
  testaRoll?: number;
  /** [sinistra, destra] sue */
  braccia?: readonly [Braccio, Braccio];
  piedi?: readonly [Piede, Piede];
  viso?: Viso;
  resp?: number;
  /** la mantella: se c'è, e dove la spinge l'aria (nello spazio della persona, 0…1) */
  mantella?: { spinta: readonly [number, number]; onda: number } | null;
}
