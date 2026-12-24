// cartoni/motore/film.ts — che cosa bisogna dire di un film perché i motori lo sappiano fare. Puro.
//
// Il film vero sta in <storia>/film/film.ts: per farne un altro si cambia quello, non i motori (docs/CEL.md, «Un film nuovo»).

export interface Cartello {
  /** quando compare e quando se ne va (secondi) */
  da: number;
  a: number;
  righe: { testo: string; corpo: number; y: number }[];
}
export interface Coda {
  /** il video muto che sta dietro, dalla cartella di uscita, e il brano, dalla cartella dei brani */
  sfondo: string;
  brano: string;
  durata: number;
  /** le righe; `titoli` sono quelli degli episodi, in ordine */
  cartelli(titoli: string[]): Cartello[];
}
export interface Film {
  titolo: string;
  /** gli episodi in ordine: una fila per ogni film, se la storia ne fa più d'uno */
  episodi: readonly (readonly string[])[];
  /** gli episodi in cui si entra in dissolvenza; negli altri dal nero */
  dissolvenze?: readonly string[];
  /** la cartella coi testi, uno per episodio (<id>.md), dalla radice della repo */
  prosa: string;
  /** chi parla: come lo chiama il testo → il nome della sua cartella */
  nomi: Readonly<Record<string, string>>;
  /** il suono dei passi del copione, e di chi è: suona quando le sue zampe toccano terra */
  passi?: { suono: string; chi: string; ritmo: number };
  coda?: Coda;
  /** le puntate da guardare di fila, se la storia ne fa: il grafo e l'indice dei volumi (motore/serie.ts), dalla radice della repo */
  serie?: { grafo: string; indice: string };
}

/** Il titolo di un episodio, dall'intestazione della sua prosa (`# ep02 — Il titolo`). */
export function titoloDallaProsa(prosa: string): string | undefined {
  return /^#\s+ep\d+\s+[—–-]\s+(.+?)\s*$/m.exec(prosa)?.[1];
}

/** Che cosa non va in un film, in parole. Vuoto: tutto a posto. */
export function difettiFilm(f: Film): string[] {
  const tutti = f.episodi.flat();
  return [
    ...(f.titolo ? [] : ["manca il titolo"]),
    ...(tutti.length ? [] : ["non c'è nessun episodio"]),
    ...tutti.filter((id, n) => tutti.indexOf(id) !== n).map((id) => `${id} c'è due volte`),
    ...tutti.filter((id) => !/^ep\d{2,}$/.test(id)).map((id) => `«${id}» non è un nome di episodio (ep01, ep02…)`),
    ...(f.dissolvenze ?? []).filter((id) => f.episodi.every((e) => e.indexOf(id) < 1)).map((id) => `si entra in ${id} in dissolvenza, ma prima non c'è niente`),
  ];
}
