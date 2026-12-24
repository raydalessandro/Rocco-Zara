// Quello che tutte le scene di ep01 hanno dal rigiro finale: i volti che recitano (docs/RECITAZIONE.md), il peso
// (docs/PESO.md), la coda di Zara che resta indietro (docs/CEL.md) e la luce del film (docs/COLORI_FILM.md).
//
// Le scene restano quelle che Ray ha approvato: qui si avvolge la regia, i tempi e le voci non si toccano.

import { type Nota, recita } from "../../../cel/recitazione";
import type { Tappa } from "../../../cel/cast/rocco/moto";
import type { Istante, Luce, Regia } from "../../../cel/motore/contratti";
import { luceFilm } from "../../../film/colori";

/** La luce della mappa dei colori, che cammina con la scena. */
export const luceDi = (scena: string) => (i: Pick<Istante, "t" | "durata">): Luce => luceFilm("ep01", scena, i.t / i.durata);
/** Il giorno di ep01: verde e aria. Per chi ci mescola qualcos'altro. */
export const GIORNO: Luce = luceFilm("ep01", "s02");

/** Volti, peso e coda. `gesti` sono i pochi momenti in cui il volto dice una cosa precisa, su una parola. */
export const rigira = (regia: Regia, gesti: readonly Nota[] = []): Regia => ({ ...recita(regia, { gesti }), peso: true, inerzia: true });

/**
 * La strada di una camminata lunga vista di fianco: `cammina` la allunga con la prospettiva di chi ci viene incontro,
 * e se la figura resta della stessa grandezza le zampe scivolano.
 */
export const diFianco = (T: Tappa): Tappa => ({ ...T, dx: T.dx / T.scala, scala: 1 });
