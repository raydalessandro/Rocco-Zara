// cartoni/episodi/ep01/partitura.ts — la musica di «ep01 — Due mondi».
//
// La musica segue le inquadrature (se il montaggio cambia, lei gli va dietro) e
// sta sotto le voci. La suonano i tre brani scelti da Ray (cartoni/brani), a tagli:
//  - «Due mondi»: la corsa di Zara, poi l'amicizia (nasce in s13, torna nel finale);
//  - «L'acqua e la notte»: la collina, la pietra tiepida (s06, s20), la corda di Toraki (s07, s15c);
//  - «La tempesta e il riparo»: s11 e il temporale (do minore: mai attaccato al Re).
// Restano scritti in codice due temi piccoli: i passi di Rocco nel basso e la gazza.

import { type Nota, type Sezione, type SezioneBrano, suona } from "../../audio/partitura";
import { PASSI_ROCCO } from "../../audio/temi";
import { ATTESA } from "./attese";

const SPIA: Nota[] = [[0, 0.5, 76], [0.5, 0.5, 75], [1, 0.5, 76], [2, 0.5, 79], [2.5, 0.5, 78], [3, 0.5, 76], [4, 0.5, 71], [4.5, 0.5, 72], [5, 0.5, 71], [6, 1, 76]];

/** Quando parte la canzone in s25, e dopo quanti secondi il suo ritornello si aggancia all'apertura (45,95 − 34,075). */
const CANTO = 0.2 + ATTESA.s25;
const SALTO = 11.875;

const SEZIONI: (Sezione | SezioneBrano)[] = [
  // la collina dall'alto, piano: l'acqua dei laghi prima di tutto il resto
  { da: "s01", a: "s01", brano: { id: "acqua-e-notte", sezione: "riva", vol: 0.4, entra: 1.5, esce: 2 } },
  { da: "s02", a: "s03", brano: { id: "due-mondi", sezione: "gioco", vol: 0.32, entra: 0.6, esce: 2.5 } },
  // s04: lo schiocco del martin pescatore — silenzio
  { da: "s05", a: "s05", brano: { id: "acqua-e-notte", sezione: "largo", vol: 0.35, entra: 1.2, esce: 2.5 } },
  // la pietra tiepida ha il suo taglio, che torna all'alba dopo la tempesta (s20)
  { da: "s06", a: "s06", ritardo: 1, brano: { id: "acqua-e-notte", sezione: "lume", vol: 0.38, entra: 1.2, esce: 2.5 } },
  // la corda di Toraki: lo stesso taglio della sera del «Mio fratello—» (s15c)
  { da: "s07", a: "s07", ritardo: 0.8, brano: { id: "acqua-e-notte", sezione: "fratello", vol: 0.38, entra: 0.8, esce: 2.5 } },
  { da: "s08", a: "s09", bpm: 72, accordi: ["Bm", "G", "D", "A"], bpa: 4, basso: PASSI_ROCCO, vel: 0.8 },
  { da: "s10", a: "s10", bpm: 126, accordi: ["Em", "Em", "A", "A"], bpa: 4, arpa: "staccato", melodia: SPIA, attacco: 4, vel: 0.7 },
  // s11: la musica si spegne da sola mentre lui sale, così il CRACK cade nel silenzio
  { da: "s11", a: "s11", brano: { id: "tempesta-e-riparo", sezione: "attesa", vol: 0.35, entra: 1, esce: 1.5 } },
  // s12: il CRACK — la musica tace (è la battuta comica)
  { da: "s13", a: "s14", ritardo: 1.2, brano: { id: "due-mondi", sezione: "incontro", vol: 0.3, entra: 0.2, esce: 2.5 } },
  // s15a: Rocco entra nel canneto — solo i suoi passi nel basso, poi il crollo (la musica non commenta)
  { da: "s15a", a: "s15a", bpm: 84, accordi: ["D", "Bm"], bpa: 4, basso: PASSI_ROCCO, vel: 0.55 },
  { da: "s15b", a: "s15b", ritardo: 4.2, brano: { id: "due-mondi", sezione: "cammino", vol: 0.35, entra: 0.6, esce: 1.8 } },
  // s15c: la sera del «Mio fratello—»: la corda di Toraki, piano, e la frase che non finisce
  { da: "s15c", a: "s15c", ritardo: 1.4, brano: { id: "acqua-e-notte", sezione: "fratello", vol: 0.4, entra: 0.6, esce: 2.5 } },
  // la tempesta (do minore): entra dopo il fischio della marmotta, staccata dalla musica in Re
  { da: "s16", a: "s17", ritardo: 2.5, brano: { id: "tempesta-e-riparo", sezione: "nubi", vol: 0.3, entra: 2, esce: 1.5 } },
  { da: "s18", a: "s18", brano: { id: "tempesta-e-riparo", sezione: "tempesta", vol: 0.28, entra: 0.6, esce: 2 } },
  { da: "s19", a: "s19", ritardo: 1.2, brano: { id: "tempesta-e-riparo", sezione: "riparo", vol: 0.28, entra: 1, esce: 2.5 } },
  { da: "s20", a: "s20", ritardo: 1, brano: { id: "acqua-e-notte", sezione: "lume", vol: 0.38, entra: 1.2, esce: 2.5 } },
  { da: "s21", a: "s21", bpm: 100, accordi: ["Em", "A", "Em", "A"], bpa: 4, arpa: "staccato", melodia: SPIA, attacco: 8, vel: 0.7 },
  { da: "s22", a: "s24", ritardo: 0.5, brano: { id: "due-mondi", sezione: "sottovoce", vol: 0.32, entra: 0.8, esce: 2 } },
  // la partenza: «Rocco e Zara», la canzone. L'apertura suonata sta sotto la narratrice; il canto entra
  // quando lei ha finito, col salto a tempo (SALTO) da «apertura» a «si-sono-incontrati». Serve che s26 regga
  // fino alla fine del ritornello: s25 + s26 almeno 52 secondi
  { da: "s25", a: "s26", ritardo: CANTO, brano: { id: "rocco-e-zara", sezione: "apertura", vol: 0.36, entra: 1, esce: 0.12 } },
  { da: "s25", a: "s26", ritardo: CANTO + SALTO, brano: { id: "rocco-e-zara", sezione: "si-sono-incontrati", vol: 0.5, entra: 0.12, esce: 0.6 } },
];

/** Tutta la musica dell'episodio: le sezioni, suonate dal suonatore del motore. */
export const musicaEp01 = suona(SEZIONI);

export default musicaEp01;
