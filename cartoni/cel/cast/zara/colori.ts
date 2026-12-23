// I colori di Zara: le quattro ancore della scheda (saga/bible/zara.md) e quello che ne discende.
// Il caldo e il freddo non stanno qui: li dà la luce della scena.
import { mix } from "../../motore/numeri";

export const ANCORE = { manto: "#d08a3e", striscia: "#241f1a", crema: "#efe3cd", occhi: "#7da05a" } as const;

export interface Colori {
  manto: string;
  /** le zampe dall'altra parte: un filo più scure, per staccarle */
  lontano: string;
  striscia: string;
  crema: string;
  cremaLontana: string;
  ink: string;
  naso: string;
  dentro: string;
  bianco: string;
}
/** Bagnata: il pelo si scurisce e si spegne. */
export function colori(bagnato = 0): Colori {
  const b = (c: string, k = 0.34) => mix(c, "#4a3a2e", k * bagnato);
  return {
    manto: b(ANCORE.manto),
    lontano: b(mix(ANCORE.manto, "#6b3f26", 0.3)),
    striscia: ANCORE.striscia,
    crema: b(ANCORE.crema, 0.3),
    cremaLontana: b(mix(ANCORE.crema, "#8a6248", 0.32)),
    ink: "#33231a",
    naso: "#c77f70",
    dentro: b("#dcaa8c"),
    bianco: b("#fbf6ea", 0.2),
  };
}
