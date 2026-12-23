// cartoni/episodi/ep07/partitura.ts — la musica di «ep07 — La breccia».
//
// Coi brani scelti da Ray (cartoni/brani), a tagli, e pochi temi scritti in codice. È l'episodio con meno musica: qui il
// suono che conta è l'acqua, e la musica le lascia il posto. La tempesta (Do minore) non tocca mai la musica in Re:
// tra le due c'è sempre una scena senza niente.
//
// Silenzi voluti: il filo d'acqua che canta (s02-s03); l'acqua di neve (s06); il basto vuoto e la pietra che trema
// (s09-s10); lo specchio, dove tutto si fa lontano (s16); l'aggancio (s18); il fiato corto e il dito (s21-s22); il
// basto che torna pieno (s24); la parola spesa male (s27).

import { type Nota, type Sezione, type SezioneBrano, suona } from "../../audio/partitura";
import { AMICIZIA, CORDA, PASSI_ROCCO } from "../../audio/temi";

/** L'inizio del tema dell'amicizia, lento il doppio: Rocco davanti a quel che gli somiglia, da solo. */
const DA_SOLO: Nota[] = AMICIZIA.slice(0, 9).map(([b, d, m]) => [b * 2, d * 2, m]);

const SEZIONI: (Sezione | SezioneBrano)[] = [
  { da: "s01", a: "s01", brano: { id: "acqua-e-notte", sezione: "riva", vol: 0.34, entra: 2, esce: 3.5 } },
  // corno e incastro nello stesso quadro
  { da: "s04", a: "s04", bpm: 58, accordi: ["Bm", "G"], bpa: 4, basso: PASSI_ROCCO, vel: 0.9, ritardo: 0.3 },
  // i danni col nome; il cordino senza nome resta senza musica
  { da: "s05", a: "s05", ritardo: 1.2, brano: { id: "acqua-e-notte", sezione: "ricordo", vol: 0.32, entra: 1.5, esce: 4 } },
  // il tasso, il Giurato
  { da: "s07", a: "s08", ritardo: 1.5, brano: { id: "tempesta-e-riparo", sezione: "nubi", vol: 0.28, entra: 2.5, esce: 3.5 } },
  // la pietra più bella: tre volte no
  { da: "s11", a: "s11", ritardo: 0.8, brano: { id: "due-mondi", sezione: "gioco", vol: 0.24, entra: 1, esce: 5 } },
  // «Serve storta»
  { da: "s12", a: "s12", ritardo: 2, brano: { id: "due-mondi", sezione: "sottovoce", vol: 0.28, entra: 2, esce: 3 } },
  { da: "s13", a: "s13", bpm: 56, accordi: ["Bm", "G", "D", "A"], bpa: 4, arpa: "rado", melodia: DA_SOLO, attacco: 1, vel: 1.1, ritardo: 2 },
  // la piena arriva prima
  { da: "s14", a: "s15", ritardo: 2.5, brano: { id: "tempesta-e-riparo", sezione: "tempesta", vol: 0.34, entra: 0.6, esce: 1.2 } },
  // s16: tutto si allontana. Si muove, e il rumore torna: la musica con lui, fino alla breccia
  { da: "s17", a: "s17", ritardo: 1.4, brano: { id: "tempesta-e-riparo", sezione: "vento", vol: 0.34, entra: 0.8, esce: 2 } },
  // s18: acqua, e l'aggancio. Poi la luce che corre di torre in torre, e le corde sbagliate che sono quelle giuste
  { da: "s19", a: "s20", ritardo: 3, brano: { id: "due-mondi", sezione: "cammino", vol: 0.34, entra: 1.5, esce: 3.5 } },
  // s21-s22: solo lui. Lontano, una tigre bianca: la sua corda, nella notte
  { da: "s23", a: "s23", bpm: 58, accordi: ["D", "Bm", "G", "A"], bpa: 4, arpa: "rado", melodia: CORDA, attacco: 0, vel: 1.2, ritardo: 1.6 },
  // l'alba; «Ha un nome» resta quasi da sola
  { da: "s25", a: "s26", ritardo: 0.8, brano: { id: "acqua-e-notte", sezione: "ritorno", vol: 0.36, entra: 2, esce: 4 } },
  { da: "s28", a: "s28", ritardo: 1.5, brano: { id: "acqua-e-notte", sezione: "lume", vol: 0.32, entra: 1.5, esce: 2 } },
  { da: "s29", a: "s30", ritardo: 0.4, brano: { id: "due-mondi", sezione: "commiato", vol: 0.38, entra: 1.5, esce: 3 } },
];

/** Tutta la musica dell'episodio: le sezioni, suonate dal suonatore del motore. */
export default suona(SEZIONI);
