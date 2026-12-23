// cartoni/episodi/ep02/partitura.ts — la musica di «ep02 — Il regno senza riflesso».
//
// La musica segue le inquadrature e sta sotto le voci. Come in ep01 la suonano i brani scelti
// da Ray (cartoni/brani), a tagli:
//  - «L'acqua e la notte»: è l'episodio suo — il lago, il riflesso, la traversata; e la corda di
//    Toraki, con lo stesso taglio di ep01 (s07, s15c);
//  - «Due mondi»: la riva piena di gente, la solitudine che se ne va, il finale;
//  - la ninna-nanna cantata (s06), che è un brano a parte.
// Restano scritti in codice due temi piccoli: Brénta (due note ribattute, tòc tòc) e i passi di Rocco.
// I silenzi sono voluti: s16–s17, dove il lago tace, e s21, dove si sente la corda che tira.

import { type Sezione, type SezioneBrano, suona } from "../../audio/partitura";
import { BRENTA, PASSI_ROCCO } from "../../audio/temi";

const SEZIONI: (Sezione | SezioneBrano)[] = [
  // l'alba, la folaga, il bosco che si apre
  { da: "s01", a: "s02", brano: { id: "acqua-e-notte", sezione: "riva", vol: 0.4, entra: 1.5, esce: 2.5 } },
  // le passerelle, le linci dappertutto, il cenno
  { da: "s03", a: "s04", ritardo: 0.6, brano: { id: "due-mondi", sezione: "cammino", vol: 0.3, entra: 0.8, esce: 2.5 } },
  // la tana di canne, la notte che scende; poi canta la ninna-nanna (s06), e s07 è solo respiro
  { da: "s05", a: "s05", ritardo: 0.8, brano: { id: "acqua-e-notte", sezione: "buonanotte", vol: 0.34, entra: 1.2, esce: 2.5 } },
  // il Custode sul masso, e il lago che si attraversa
  { da: "s08", a: "s08", ritardo: 1, brano: { id: "acqua-e-notte", sezione: "lume", vol: 0.32, entra: 1.2, esce: 2.5 } },
  { da: "s09", a: "s09", bpm: 104, accordi: ["D", "A", "Bm", "G"], bpa: 4, arpa: "staccato", melodia: BRENTA, attacco: 4, vel: 0.6 },
  // la lince piccola: tanti musi, quasi come il suo
  { da: "s10", a: "s10", ritardo: 0.8, brano: { id: "acqua-e-notte", sezione: "ricordo", vol: 0.34, entra: 1, esce: 2.5 } },
  // il riflesso
  { da: "s11", a: "s11", ritardo: 0.8, brano: { id: "acqua-e-notte", sezione: "largo", vol: 0.36, entra: 1.5, esce: 3 } },
  // salire in barca: una trattativa
  { da: "s12", a: "s12", bpm: 84, accordi: ["G", "D", "A", "D"], bpa: 4, basso: PASSI_ROCCO, vel: 0.65 },
  // la traversata
  { da: "s13", a: "s15", ritardo: 0.6, brano: { id: "acqua-e-notte", sezione: "acqua", vol: 0.36, entra: 1.5, esce: 3 } },
  // s16–s17: il silenzio salì dall'acqua — niente musica
  // la corda sul legno, e lo sguardo di Brénta
  { da: "s18", a: "s19", ritardo: 0.8, brano: { id: "acqua-e-notte", sezione: "fratello", vol: 0.38, entra: 0.8, esce: 2.5 } },
  // la solitudine che se ne va
  { da: "s20", a: "s20", ritardo: 0.8, brano: { id: "due-mondi", sezione: "sottovoce", vol: 0.32, entra: 1.2, esce: 2.5 } },
  // s21: la corda che tira — niente musica
  // il nodo accanto a quello di Toraki; poi la barca dice di sì anche a loro
  { da: "s22", a: "s23", ritardo: 6.6, brano: { id: "acqua-e-notte", sezione: "ritorno", vol: 0.36, entra: 1.2, esce: 2.5 } },
  // l'approdo: il conto si paga al ritorno
  { da: "s24", a: "s25", bpm: 100, accordi: ["D", "A", "Bm", "G"], bpa: 4, arpa: "staccato", melodia: BRENTA, attacco: 8, vel: 0.55 },
  // via lungo la riva, i due nodi, la coda
  { da: "s26", a: "s28", ritardo: 0.5, brano: { id: "due-mondi", sezione: "commiato", vol: 0.4, entra: 1.5, esce: 3 } },
];

/** Tutta la musica dell'episodio: le sezioni, suonate dal suonatore del motore. */
export const musicaEp02 = suona(SEZIONI);

export default musicaEp02;
