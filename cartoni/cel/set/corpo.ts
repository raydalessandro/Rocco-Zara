// cartoni/cel/set/corpo.ts — quello che un personaggio deve dire di sé per salire sul set. Puro.
//
// Ognuno lo porta con sé in `cast/<id>/set.ts` (che esporta `set`); la regia passa a `proietta` quelli che usa.

import type { PosaBase } from "../motore/contratti";

/** Come cammina un corpo, in unità sue: quanto avanza in un ciclo, quanto del ciclo una zampa sta a terra, e per ognuna quando tocca e dove sta da ferma [lato, avanti]. */
export interface Andatura {
  falcata: number;
  appoggio: number;
  zampe: Readonly<Record<string, { tocca: number; ferma: readonly [number, number] }>>;
}
/** Una palla del corpo, in unità sue: [lato, giù, avanti, raggio]. */
export type PallaCorpo = readonly [number, number, number, number];
export interface SulSet {
  /** quanto è grande nel mondo: la scala del suo pupazzo */
  scala: number;
  /** mezza lunghezza a terra: per sapere quando la camera gli sta contro */
  largo: number;
  /** la testa, per le mosse di camera: quanto sta in alto, quanto è grande, quanto sta avanti ai piedi (nel mondo) */
  testa: { su: number; testa: number; avanti: number };
  /** le catene di palle del corpo in quella posa: ne viene l'ombra a terra */
  catene(posa: PosaBase, t: number): (readonly PallaCorpo[])[];
  /** se sul set cammina */
  andatura?: Andatura;
  /** chi ha il pelo nero: accanto al fuoco i suoi toni si accendono, o naso e bocca si perdono. Quanto, al massimo */
  nero?: readonly [number, number, number];
}
/** La palla che sta in un punto del corpo. */
export const palla = (p: readonly number[], raggio: number): PallaCorpo => [p[0], p[1], p[2], raggio];
