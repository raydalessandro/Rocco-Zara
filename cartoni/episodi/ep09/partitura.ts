// cartoni/episodi/ep09/partitura.ts — la musica di «ep09 — La terra del tributo».
//
// I brani scelti da Ray (cartoni/brani), a tagli; in codice solo i temi piccoli: il passo di Rocco quando la strada
// si accorge di lui, l'Aperto quando rivede Sodo. L'episodio è una casa che non lo aspettava: la musica apre,
// poi si fa da parte a ogni cosa che pesa, e torna intera solo ai due tagli sulla riva.
//
// Silenzi voluti: «È più—» (s03, il vento e basta); il Cordone che si perde tra le corde (s05); «Quello è partito»
// (s07); la goccia sotto il conto (s09); l'occhio di Artiglio (s12); chi passa oltre (s15); Sodo che parla, e i nomi
// uno per uno (s16-s17: dopo ogni nome, niente).

import { type Sezione, type SezioneBrano, suona } from "../../audio/partitura";
import { APERTO, PASSI_ROCCO } from "../../audio/temi";

const SEZIONI: (Sezione | SezioneBrano)[] = [
  // l'Aperto si apre
  { da: "s01", a: "s01", brano: { id: "due-mondi", sezione: "incontro", vol: 0.38, entra: 1.5, esce: 3 } },
  // la sua ombra sulla strada: il suo passo, sotto
  { da: "s02", a: "s02", bpm: 66, accordi: ["Bm", "G", "D", "A"], bpa: 4, basso: PASSI_ROCCO, vel: 0.6, ritardo: 12 },
  { da: "s04", a: "s04", ritardo: 1, brano: { id: "due-mondi", sezione: "gioco", vol: 0.24, entra: 1, esce: 2.5 } },
  // i piccoli nella sua ombra
  { da: "s06", a: "s06", ritardo: 0.5, brano: { id: "due-mondi", sezione: "cammino", vol: 0.36, entra: 1.5, esce: 3 } },
  { da: "s08", a: "s08", ritardo: 1.5, brano: { id: "acqua-e-notte", sezione: "ricordo", vol: 0.36, entra: 1.5, esce: 3 } },
  // la colonna, e la biscia: le nuvole della tempesta, ancora lontane
  { da: "s10", a: "s11", ritardo: 0.8, brano: { id: "tempesta-e-riparo", sezione: "nubi", vol: 0.32, entra: 2, esce: 4 } },
  { da: "s13", a: "s13", ritardo: 1.5, brano: { id: "acqua-e-notte", sezione: "riva", vol: 0.34, entra: 2, esce: 3 } },
  // due cuccioli in una pozza: l'Aperto, da lontano, e si interrompe
  { da: "s14", a: "s14", bpm: 60, accordi: ["D", "G", "Bm", "A"], bpa: 4, arpa: "rado", melodia: APERTO, attacco: 1, vel: 0.55, ritardo: 3 },
  // la zampa che copre il cerchietto
  { da: "s18", a: "s18", ritardo: 1.2, brano: { id: "acqua-e-notte", sezione: "lume", vol: 0.28, entra: 2, esce: 3 } },
  { da: "s19", a: "s19", ritardo: 2, brano: { id: "due-mondi", sezione: "sottovoce", vol: 0.28, entra: 2, esce: 4 } },
  // il guado segnato era il resto della frase
  { da: "s20", a: "s21", ritardo: 2, brano: { id: "acqua-e-notte", sezione: "ritorno", vol: 0.38, entra: 2, esce: 4 } },
];

export default suona(SEZIONI);
