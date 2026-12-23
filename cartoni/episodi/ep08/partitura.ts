// cartoni/episodi/ep08/partitura.ts — la musica di «ep08 — Le Pietre Incise».
//
// Coi brani scelti da Ray (cartoni/brani), a tagli, e pochi temi scritti in codice. Il suono dell'episodio è il doppio
// passo dell'orso: la musica tace dove manca (s03) e dove torna (s18, s25). La corda di Toraki torna in s24 e s27: i
// nodi, e i segni uguali di mano.
//
// Silenzi voluti: la porta senza il passo (s03); il ponte (s08); la parola sbagliata (s11); le Pietre senza rumore
// (s14); tutto il litigio (s15-s17) e il passo che torna (s18); la fascia (s20); il nodo della Leonessa (s22); il
// doppio passo alla porta (s25).

import { type Nota, type Sezione, type SezioneBrano, suona } from "../../audio/partitura";
import { CORDA, ZARA } from "../../audio/temi";

/** Il tema di Zara lento il doppio, come l'ha imparato sui Massi: è il modo in cui legge le pietre. */
const ZARA_LENTA: Nota[] = ZARA.map(([b, d, m]) => [b * 2, d * 2, m]);

const SEZIONI: (Sezione | SezioneBrano)[] = [
  { da: "s01", a: "s01", brano: { id: "acqua-e-notte", sezione: "riva", vol: 0.32, entra: 2, esce: 4 } },
  { da: "s02", a: "s02", ritardo: 1.5, brano: { id: "due-mondi", sezione: "incontro", vol: 0.28, entra: 2, esce: 3.5 } },
  // s03: alla porta manca un suono. Zara legge il muro del pozzo
  { da: "s04", a: "s04", bpm: 62, accordi: ["D", "G", "Bm", "A"], bpa: 4, arpa: "rado", melodia: ZARA_LENTA, attacco: 2, vel: 0.5, ritardo: 1.5 },
  // il falco; s06 comincia dopo il nero
  { da: "s05", a: "s05", ritardo: 1.2, brano: { id: "tempesta-e-riparo", sezione: "nubi", vol: 0.26, entra: 2, esce: 4.5 } },
  // la salita
  { da: "s06", a: "s07", ritardo: 2.6, brano: { id: "due-mondi", sezione: "cammino", vol: 0.32, entra: 2, esce: 3.5 } },
  // s08: il vuoto. Comodo
  { da: "s09", a: "s09", ritardo: 0.8, brano: { id: "due-mondi", sezione: "gioco", vol: 0.28, entra: 1, esce: 2.5 } },
  { da: "s10", a: "s10", ritardo: 1.5, brano: { id: "acqua-e-notte", sezione: "lume", vol: 0.32, entra: 2, esce: 3.5 } },
  // le Pietre, e la zampa sulla pietra tiepida
  { da: "s12", a: "s13", ritardo: 1.2, brano: { id: "acqua-e-notte", sezione: "largo", vol: 0.36, entra: 2, esce: 3.5 } },
  // s14-s18: niente. Il litigio, la striscia vuota, il passo
  { da: "s19", a: "s19", ritardo: 2, brano: { id: "tempesta-e-riparo", sezione: "riparo", vol: 0.28, entra: 2.5, esce: 4 } },
  // s20: gli occhi su di lui. Gli anelli sulla lastra
  { da: "s21", a: "s21", ritardo: 1.5, brano: { id: "acqua-e-notte", sezione: "ricordo", vol: 0.3, entra: 1.5, esce: 3 } },
  // quel sì, e il secondo nodo: il punto alto
  { da: "s23", a: "s23", ritardo: 1.5, brano: { id: "due-mondi", sezione: "sottovoce", vol: 0.28, entra: 2, esce: 2 } },
  { da: "s24", a: "s24", ritardo: 0.6, brano: { id: "due-mondi", sezione: "insieme", vol: 0.38, entra: 1.5, esce: 4 } },
  // s25: il passo c'è già. Il falco, dritto
  { da: "s26", a: "s26", ritardo: 1.4, brano: { id: "tempesta-e-riparo", sezione: "attesa", vol: 0.3, entra: 1.5, esce: 3 } },
  { da: "s27", a: "s27", bpm: 60, accordi: ["D", "Bm", "G", "A"], bpa: 4, arpa: "rado", melodia: CORDA, attacco: 0, vel: 0.6, ritardo: 2 },
  { da: "s28", a: "s29", ritardo: 1, brano: { id: "acqua-e-notte", sezione: "buonanotte", vol: 0.38, entra: 2, esce: 3 } },
];

/** Tutta la musica dell'episodio: le sezioni, suonate dal suonatore del motore. */
export default suona(SEZIONI);
