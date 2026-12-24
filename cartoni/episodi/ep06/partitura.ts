// cartoni/episodi/ep06/partitura.ts — la musica di «ep06 — L'equivoco che rotola».
//
// È l'episodio più allegro, e il mercato va a tempo: da s04 a s13 è quasi un numero musicale senza parole (l'idea è della regia
// del film), coi brani scelti da Ray (cartoni/brani) e, tra l'uno e l'altro, lo staccato scritto in codice sul tema dell'amicizia.
//
// Silenzi voluti: Rocco che si volta (s08), «TROVATA!» e la sua eco (s14), il silenzio dei mercati e i forestieri (s15, s17),
// la domanda ai baffi (s18).

import { type Sezione, type SezioneBrano, suona } from "../../audio/partitura";
import { AMICIZIA, PASSI_ROCCO } from "../../audio/temi";

const SEZIONI: (Sezione | SezioneBrano)[] = [
  // il mercato suona prima di vedersi
  { da: "s01", a: "s02", ritardo: 0.6, brano: { id: "due-mondi", sezione: "cammino", vol: 0.34, entra: 1.5, esce: 2.5 } },
  // il pegno: due voci basse
  { da: "s03", a: "s03", bpm: 72, accordi: ["D", "G", "Bm", "A"], bpa: 4, arpa: "rado", vel: 0.4, ritardo: 1 },
  // lo scambio, la slitta, le tre sacche, quella sbagliata
  { da: "s04", a: "s04", bpm: 104, accordi: ["D", "D", "G", "A"], bpa: 4, arpa: "staccato", basso: "radici", vel: 0.42, ritardo: 0.8 },
  { da: "s05", a: "s07", ritardo: 6.6, brano: { id: "due-mondi", sezione: "gioco", vol: 0.34, entra: 0.3, esce: 2 } },
  // Fagotto raccoglie tutto; poi nessuno lo guarda
  { da: "s09", a: "s09", bpm: 112, accordi: ["D", "G", "D", "A"], bpa: 4, arpa: "staccato", basso: "radici", melodia: AMICIZIA, attacco: 4, vel: 0.45, ritardo: 0.8 },
  { da: "s10", a: "s10", bpm: 60, accordi: ["G", "Bm", "Em", "D"], bpa: 4, arpa: "rado", vel: 0.42, ritardo: 0.6 },
  // il gioco di sacche visto da sopra, e la quarta che parte: nessuno se ne accorge
  { da: "s11", a: "s11", bpm: 104, accordi: ["D", "G", "A", "D"], bpa: 4, arpa: "staccato", basso: PASSI_ROCCO, vel: 0.42, ritardo: 0.4 },
  { da: "s12", a: "s13", ritardo: 0.8, brano: { id: "due-mondi", sezione: "gioco", vol: 0.3, entra: 0.8, esce: 1.2 } },
  // s14-s15: niente. Poi i due all'indietro, in punta di piedi
  { da: "s16", a: "s16", bpm: 92, accordi: ["Bm", "Em", "A", "Bm"], bpa: 4, arpa: "staccato", vel: 0.4, ritardo: 1.2 },
  { da: "s18", a: "s18", bpm: 92, accordi: ["Em", "Bm", "Em", "A"], bpa: 4, arpa: "staccato", vel: 0.32, ritardo: 0.8 },
  // la festa, applaudita due volte
  { da: "s20", a: "s21", ritardo: 0.3, brano: { id: "due-mondi", sezione: "insieme", vol: 0.34, entra: 0.6, esce: 4 } },
  { da: "s22", a: "s22", ritardo: 4.2, brano: { id: "due-mondi", sezione: "sottovoce", vol: 0.28, entra: 2, esce: 3 } },
  // l'alba, i tre di spalle, e la coda con l'inizio della loro canzone
  { da: "s23", a: "s24", ritardo: 1.4, brano: { id: "due-mondi", sezione: "commiato", vol: 0.32, entra: 2, esce: 2.5 } },
  { da: "s25", a: "s25", brano: { id: "rocco-e-zara", sezione: "apertura", vol: 0.36, entra: 0.6, esce: 1.5 } },
];

export default suona(SEZIONI);
