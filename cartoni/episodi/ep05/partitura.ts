// cartoni/episodi/ep05/partitura.ts — la musica di «ep05 — Il regno dei giuramenti».
//
// Come in ep01 la suonano i brani scelti da Ray (cartoni/brani), a tagli, e segue le scene. Qui sotto c'è sempre il ruggito
// della cascata, quindi la musica sta dove lui si allontana. Restano scritti in codice i passi di Rocco e la nota piena di
// «Il molo tenne».
//
// Silenzi voluti: la voce del tasso (s03, s19); l'orso, che ha i suoi passi (s06); dal «Grande» della Leonessa a quando il
// molo è seduto (s11-s14); la nocca sul palo (s22) e «Reso non è giurato» (s23).

import { type Sezione, type SezioneBrano, suona } from "../../audio/partitura";
import { PASSI_ROCCO } from "../../audio/temi";

const SEZIONI: (Sezione | SezioneBrano)[] = [
  // prima il ruggito da solo, poi la strada e la città
  { da: "s01", a: "s02", ritardo: 5.5, brano: { id: "due-mondi", sezione: "cammino", vol: 0.32, entra: 2, esce: 3 } },
  // i nodi addosso alla città
  { da: "s05", a: "s05", ritardo: 0.8, brano: { id: "acqua-e-notte", sezione: "riva", vol: 0.32, entra: 1.5, esce: 3 } },
  // due che non danno niente
  { da: "s07", a: "s08", ritardo: 1, brano: { id: "due-mondi", sezione: "gioco", vol: 0.28, entra: 1, esce: 2.5 } },
  // Rocco vuole dare: i suoi passi, un po' troppo grossi; poi la nocca, piano
  { da: "s09", a: "s09", bpm: 80, accordi: ["D", "G", "A", "D"], bpa: 4, arpa: "staccato", basso: PASSI_ROCCO, vel: 0.6, ritardo: 0.8 },
  { da: "s10", a: "s10", bpm: 60, accordi: ["G", "D", "Bm", "A"], bpa: 4, arpa: "rado", vel: 0.5, ritardo: 3.4 },
  // s11-s14: niente
  { da: "s15", a: "s15", ritardo: 1.5, brano: { id: "acqua-e-notte", sezione: "ricordo", vol: 0.32, entra: 2, esce: 3 } },
  // «Non era consolazione. Era un conto.»
  { da: "s16", a: "s16", ritardo: 10, brano: { id: "due-mondi", sezione: "sottovoce", vol: 0.26, entra: 2, esce: 2.5 } },
  // solo fermo: un cuore, basso
  { da: "s18", a: "s18", bpm: 58, accordi: ["Bm", "G", "Em", "A"], bpa: 4, timpani: "cuore", vel: 0.45, ritardo: 5 },
  // il punto alto: dall'alba al sole alto, e lui non abbassa la testa
  { da: "s20", a: "s21", ritardo: 1.5, brano: { id: "due-mondi", sezione: "insieme", vol: 0.34, entra: 2, esce: 4 } },
  // la nota piena: il molo tenne
  { da: "s22", a: "s22", bpm: 50, accordi: ["D5"], bpa: 4, arpa: "rado", vel: 0.6, ritardo: 9.6 },
  // la sera, il sasso, i cerchi
  { da: "s24", a: "s25", ritardo: 1.5, brano: { id: "acqua-e-notte", sezione: "largo", vol: 0.34, entra: 2, esce: 3.5 } },
  { da: "s26", a: "s26", ritardo: 1.2, brano: { id: "acqua-e-notte", sezione: "lume", vol: 0.32, entra: 2, esce: 2.5 } },
  { da: "s27", a: "s27", brano: { id: "acqua-e-notte", sezione: "buonanotte", vol: 0.4, entra: 1.5, esce: 2 } },
];

export default suona(SEZIONI);
