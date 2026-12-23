// cartoni/cel/luoghi/soglia/comune/suolo.ts — di che cosa è fatto il terreno, detto una volta per tutti i
// luoghi. Lo sentono le zampe quando la regia chiede `peso` (docs/PESO.md).

import type { Suolo } from "../../../motore/contratti";

export const DURO: Suolo = { tipo: "duro" };
export const ERBA: Suolo = { tipo: "erba" };
export const NEVE: Suolo = { tipo: "neve" };
/** neve pestata: tiene, e segna appena */
export const NEVE_BATTUTA: Suolo = { tipo: "neve", cede: 0.35 };
export const ACQUA_BASSA: Suolo = { tipo: "acqua" };

/** Erba dappertutto, tranne dove il prato è `libero`: strade, pietre, soglie. */
export const erbaTranne = (libero: (x: number, y: number) => boolean) => (x: number, y: number): Suolo => (libero(x, y) ? DURO : ERBA);
