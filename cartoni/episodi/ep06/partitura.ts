// cartoni/episodi/ep06/partitura.ts — la musica di «ep06 — L'equivoco che rotola».
//
// Ancora da scrivere: solo una base calma dove l'episodio comincia e dove finisce. La fa chi gira l'episodio,
// coi brani scelti da Ray (cartoni/brani) come in ep01.

import { type Sezione, suona } from "../../audio/partitura";

const SEZIONI: Sezione[] = [
  { da: "s01", a: "s01", bpm: 66, accordi: ["D", "G", "Bm", "A"], bpa: 4, arpa: "rado", vel: 0.4 },
  { da: "s25", a: "s25", bpm: 66, accordi: ["D", "G", "A", "D"], bpa: 4, arpa: "rado", vel: 0.4 },
];

export default suona(SEZIONI);
