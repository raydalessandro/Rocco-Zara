// cartoni/episodi/ep12/partitura.ts — la musica di «ep12 — A viso aperto».
//
// La suonano i brani scelti da Ray (cartoni/brani), a tagli. Nel cerchio la musica quasi non c'è: le tre cariche sono neve,
// zoccoli e fiato, e al bianco della terza (s12) non resta neanche il vento. Il re maggiore entra una volta sola, dopo «E non
// l'hai usato», e da lì accompagna fino al fiume. Il do minore dell'inizio gli sta lontano otto scene.
//
// Silenzi voluti: s04 e s07 («Storto»), s08, s10, s12, s13; s18, dove si annusa; s22, dove parla il fiume.

import { type Sezione, type SezioneBrano, suona } from "../../audio/partitura";
import { PASSI_ROCCO } from "../../audio/temi";

const SEZIONI: (Sezione | SezioneBrano)[] = [
  // il vento da solo, poi il valico col suo dente
  { da: "s01", a: "s02", ritardo: 9, brano: { id: "tempesta-e-riparo", sezione: "nubi", vol: 0.28, entra: 3, esce: 3 } },
  // avanti, solo: i suoi passi nel basso
  { da: "s03", a: "s03", bpm: 60, accordi: ["Bm", "G", "Em", "A"], bpa: 4, basso: PASSI_ROCCO, vel: 0.5, ritardo: 4.5 },
  { da: "s05", a: "s05", bpm: 54, accordi: ["Dm", "Bb", "Gm", "A"], bpa: 4, arpa: "rado", vel: 0.4, ritardo: 1.5 },
  // l'uso, detto a voce bassa
  { da: "s06", a: "s06", bpm: 50, accordi: ["Dm", "Dm", "Gm", "A"], bpa: 4, basso: "radici", timpani: "cuore", vel: 0.35, ritardo: 2 },
  // tra una carica e l'altra: l'ombra
  { da: "s09", a: "s09", bpm: 50, accordi: ["Dm", "Gm", "Bb"], bpa: 4, arpa: "rado", vel: 0.35, ritardo: 2 },
  { da: "s11", a: "s11", bpm: 48, accordi: ["Dm", "A"], bpa: 6, timpani: "cuore", vel: 0.35, ritardo: 5 },
  // il corno intero, nella luce; poi il campo che si apre, e il congedo
  { da: "s14", a: "s16", ritardo: 5.6, brano: { id: "acqua-e-notte", sezione: "largo", vol: 0.36, entra: 3, esce: 3 } },
  // delle orme che escono
  { da: "s17", a: "s17", ritardo: 1.6, brano: { id: "due-mondi", sezione: "insieme", vol: 0.32, entra: 1.5, esce: 3 } },
  // il tremito, e Zara che ripara
  { da: "s19", a: "s19", ritardo: 3, brano: { id: "acqua-e-notte", sezione: "fratello", vol: 0.34, entra: 2, esce: 3 } },
  { da: "s20", a: "s21", ritardo: 0.8, brano: { id: "acqua-e-notte", sezione: "riva", vol: 0.38, entra: 2, esce: 3.5 } },
  // s22: parla il fiume. Poi, piano, la buonanotte
  { da: "s23", a: "s23", ritardo: 5, brano: { id: "acqua-e-notte", sezione: "buonanotte", vol: 0.38, entra: 3, esce: 3 } },
];

export default suona(SEZIONI);
