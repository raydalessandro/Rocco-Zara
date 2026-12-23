// cartoni/episodi/ep04/partitura.ts — la musica di «ep04 — Il primo nodo».
//
// La musica segue le inquadrature e sta sotto le voci. Come in ep01 ed ep02 la suonano i brani
// scelti da Ray (cartoni/brani), a tagli:
//  - «La tempesta e il riparo»: la notte della piena, fino a Rocco nel varco (do minore: mai
//    attaccata al Re, in mezzo c'è sempre un silenzio);
//  - «L'acqua e la notte»: il rito, il passo di lato, l'alba, il ritorno. Il taglio «fratello» è la
//    corda di Toraki (ep01 s07 e s15c, ep02 s18): qui apre il rito (s01) e torna sul nodino vecchio (s30).
// Restano scritti in codice tre temi piccoli: Cervara al passo dei massi, l'acqua ferma, Brénta lenta.
//
// I silenzi sono voluti, e il coro delle rane ha sempre posto: la sera sul lago (s02), il grido e il
// fischio (s03), la diga che non c'è e «Reggo io» (s10–s11), «TIENE!» (s14), le rane che tacciono
// (s18), la custodia vuota (s25), il nodo che si chiude (s28) e il sì del lago (s29).

import { type Nota, type Sezione, type SezioneBrano, suona } from "../../audio/partitura";
import { BRENTA, CERVARA } from "../../audio/temi";

/** Un tema lento il doppio. */
const lento = (tema: readonly Nota[]): Nota[] => tema.map(([b, d, m]) => [b * 2, d * 2, m]);

const SEZIONI: (Sezione | SezioneBrano)[] = [
  // la sera del rito: un pegno, una corda, si torna a casa
  { da: "s01", a: "s01", ritardo: 0.4, brano: { id: "acqua-e-notte", sezione: "fratello", vol: 0.38, entra: 1.5, esce: 3 } },
  // s02: solo il coro di ogni sera. s03: il grido, il fischio
  // la piena dall'alto, il regno che si muove, i due denti
  { da: "s04", a: "s06", ritardo: 0.8, brano: { id: "tempesta-e-riparo", sezione: "nubi", vol: 0.3, entra: 2, esce: 2.5 } },
  // Zara dal bordo: l'attesa finisce da sola prima che la tana ceda
  { da: "s07", a: "s07", ritardo: 1, brano: { id: "tempesta-e-riparo", sezione: "attesa", vol: 0.3, entra: 1.2, esce: 2.5 } },
  // di zampa in zampa; la lince piccola, e il peso prima
  { da: "s08", a: "s09", ritardo: 0.8, brano: { id: "tempesta-e-riparo", sezione: "pioggia", vol: 0.26, entra: 1.5, esce: 3 } },
  // s10–s11: la diga che non c'è, «Reggo io» — solo l'acqua
  // il Custode, alla sua velocità
  { da: "s12", a: "s12", ritardo: 0.8, brano: { id: "tempesta-e-riparo", sezione: "riparo", vol: 0.28, entra: 1.5, esce: 2.5 } },
  // Rocco nel varco
  { da: "s13", a: "s13", ritardo: 0.6, brano: { id: "tempesta-e-riparo", sezione: "tempesta", vol: 0.3, entra: 0.8, esce: 1.8 } },
  // s14: l'acqua smette di crescere, «TIENE!» — tace anche la musica
  // le staffette: due battiti, un ciclo di passo (1,25 s in s16) — peso, zampa
  { da: "s15", a: "s16", bpm: 96, accordi: ["D", "A", "Bm", "G"], bpa: 4, arpa: "staccato", basso: "radici", melodia: CERVARA, attacco: 8, vel: 0.6, ritardo: 1.2 },
  // il punto più alto: l'acqua ci rimane, a pensarci
  { da: "s17", a: "s17", bpm: 50, accordi: ["Bsus", "Bm", "Bsus", "Em"], bpa: 8, vel: 0.45, ritardo: 0.8 },
  // s18: le rane tacciono — tace anche la musica
  // il passo di lato, «Vai»
  { da: "s19", a: "s20", ritardo: 1.2, brano: { id: "acqua-e-notte", sezione: "ricordo", vol: 0.34, entra: 1.5, esce: 2 } },
  // Zara andò
  { da: "s21", a: "s21", ritardo: 0.6, brano: { id: "acqua-e-notte", sezione: "acqua", vol: 0.38, entra: 1, esce: 3 } },
  // l'alba dopo la piena, con lo stesso taglio dell'alba dopo la tempesta (ep01 s20)
  { da: "s22", a: "s23", ritardo: 1.4, brano: { id: "acqua-e-notte", sezione: "lume", vol: 0.36, entra: 1.8, esce: 3 } },
  // si sale alle Coppelle; s25: la custodia — silenzio
  { da: "s24", a: "s24", ritardo: 0.6, brano: { id: "acqua-e-notte", sezione: "riva", vol: 0.34, entra: 1.5, esce: 2.5 } },
  // «Nessuno disse ladro»: Brénta lenta, in si minore
  { da: "s26", a: "s26", bpm: 52, accordi: ["Bm", "Em", "G", "Bsus"], bpa: 4, arpa: "rado", melodia: lento(BRENTA).slice(0, 6), attacco: 4, vel: 0.5 },
  // Brénta risolve: il suo tema, dopo la frase del Custode (e non finisce)
  { da: "s27", a: "s27", bpm: 76, accordi: ["D", "G", "A", "D"], bpa: 4, arpa: "rado", melodia: BRENTA.slice(0, 12), attacco: 3, vel: 0.52, ritardo: 4.8 },
  // s28: il nodo si chiude in silenzio. s29: il sì del lago è delle rane, da sole
  // il nodino vecchio: la corda di Toraki
  { da: "s30", a: "s30", ritardo: 0.8, brano: { id: "acqua-e-notte", sezione: "fratello", vol: 0.38, entra: 1.2, esce: 2.5 } },
  // a valle: Zara davanti, Cervara seconda
  { da: "s31", a: "s31", ritardo: 0.8, brano: { id: "acqua-e-notte", sezione: "ritorno", vol: 0.36, entra: 1.5, esce: 3 } },
  // il Custode saluta uno che è avanti sulla strada; e la coda, col coro
  { da: "s32", a: "s33", ritardo: 1, brano: { id: "acqua-e-notte", sezione: "buonanotte", vol: 0.38, entra: 1.5, esce: 3 } },
];

/** Tutta la musica dell'episodio: le sezioni, suonate dal suonatore del motore. */
export const musicaEp04 = suona(SEZIONI);

export default musicaEp04;
