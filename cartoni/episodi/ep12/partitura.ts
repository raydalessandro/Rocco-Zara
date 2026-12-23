// cartoni/episodi/ep12/partitura.ts — la musica di «ep12 — A viso aperto».
//
// Ancora da scrivere: solo una base calma dove l'episodio comincia e dove finisce. La fa chi gira l'episodio,
// coi brani scelti da Ray (cartoni/brani) come in ep01.

import { type Sezione, suona } from "../../audio/partitura";

const SEZIONI: Sezione[] = [
  { da: "s01", a: "s01", bpm: 66, accordi: ["D", "G", "Bm", "A"], bpa: 4, arpa: "rado", vel: 0.4 },
  { da: "s23", a: "s23", bpm: 66, accordi: ["D", "G", "A", "D"], bpa: 4, arpa: "rado", vel: 0.4 },
];

export default suona(SEZIONI);
