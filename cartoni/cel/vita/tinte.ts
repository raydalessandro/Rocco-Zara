// I colori di chi sta lontano: la luce del luogo, e l'aria che c'è in mezzo.

import type { Fotogramma } from "../motore/contratti";
import { mix } from "../motore/numeri";
import { TAVOLOZZE, tono } from "../luoghi/soglia/comune/tavolozza";

/** Porta un colore (scritto com'è di giorno, da vicino) a questa luce, con `aria` di foschia davanti: 0 vicino … 1 perso. */
export function lontano(f: Fotogramma, aria: number): (col: string) => string {
  const T = tono(f.fondale);
  const { colore } = TAVOLOZZE[f.fondale].foschia;
  return (col) => mix(T(col), colore, aria);
}
