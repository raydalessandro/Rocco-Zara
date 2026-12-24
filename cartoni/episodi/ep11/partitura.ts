// cartoni/episodi/ep11/partitura.ts — la musica di «ep11 — La corte della Serpe».
//
// La suonano i brani scelti da Ray (cartoni/brani), a tagli. La trappola è in do minore (La tempesta e il riparo); il mulo
// e quelli che passano sono in re maggiore: tra le due cose c'è sempre un silenzio o un nero.
//
// Silenzi voluti: la voce sui tetti (s01); la punta di Aspide che incide (s06); dal riconoscersi allo stilo fermo, tutto
// (s11-s12); lo stilo che scende e «Scusa» (s14 e l'inizio di s15), dove si sentono solo i quattro tratti e i passi; il
// Mercante che si ferma (s18).

import { type Sezione, type SezioneBrano, suona } from "../../audio/partitura";

const SEZIONI: (Sezione | SezioneBrano)[] = [
  // «ci hanno trovati»: l'imbuto si stringe, fino al mulo che s'inchina
  { da: "s01", a: "s03", ritardo: 11.5, brano: { id: "tempesta-e-riparo", sezione: "nubi", vol: 0.3, entra: 3, esce: 3 } },
  // la corte al sole: poche note, fredde e pulite
  { da: "s04", a: "s04", bpm: 58, accordi: ["Dm", "Bb", "Gm", "A"], bpa: 4, arpa: "rado", vel: 0.75, ritardo: 1.5 },
  // il segno del mulo, il basto: lo conosciamo
  { da: "s05", a: "s05", ritardo: 8.2, brano: { id: "acqua-e-notte", sezione: "ricordo", vol: 0.32, entra: 2, esce: 3 } },
  // dal nero: il falco sa a metà, Bissa vuole il suo turno
  { da: "s07", a: "s08", ritardo: 1.4, brano: { id: "tempesta-e-riparo", sezione: "vento", vol: 0.28, entra: 2, esce: 3.5 } },
  // la fila che avanza: un passo e una sosta, nel basso
  { da: "s09", a: "s10", bpm: 54, accordi: ["Dm", "Gm", "Bb", "A"], bpa: 4, basso: "radici", timpani: "cuore", vel: 0.7, ritardo: 1.2 },
  // s11-s12: niente. Poi il litigio, dal nero
  { da: "s13", a: "s13", ritardo: 0.8, brano: { id: "tempesta-e-riparo", sezione: "tempesta", vol: 0.28, entra: 0.6, esce: 2.5 } },
  // s14: quattro tratti. Dopo «Scusa», quando la strada si apre, si ricomincia a camminare
  { da: "s15", a: "s16", ritardo: 9.2, brano: { id: "due-mondi", sezione: "cammino", vol: 0.32, entra: 2.5, esce: 3.5 } },
  // il saluto vero
  { da: "s17", a: "s17", ritardo: 1.8, brano: { id: "acqua-e-notte", sezione: "fratello", vol: 0.36, entra: 2, esce: 3 } },
  // l'ultimo inchino, e la strada sua
  { da: "s19", a: "s19", ritardo: 1.2, brano: { id: "acqua-e-notte", sezione: "largo", vol: 0.36, entra: 2, esce: 3.5 } },
  // la lista è cresciuta di uno
  { da: "s20", a: "s20", bpm: 52, accordi: ["Dm", "Gm"], bpa: 4, arpa: "rado", vel: 0.7, ritardo: 8.6 },
  { da: "s21", a: "s21", bpm: 52, accordi: ["Dm"], bpa: 6, arpa: "rado", vel: 0.6 },
];

export default suona(SEZIONI);
