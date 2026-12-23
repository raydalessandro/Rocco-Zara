// cartoni/episodi/ep03/partitura.ts — la musica di «ep03 — Lo specchio».
//
// Come in ep01 la suonano i brani scelti da Ray (cartoni/brani), a tagli, e segue le scene. Restano scritti in codice
// i temi piccoli: Cervara è il tema di Zara capovolto e lento il doppio (lo specchio), e arriva coi suoi gesti: ferma sul
// masso, i ciuffi, «È come i ciuffi». Nel finale i due temi suonano insieme, uno per parte: i due riflessi.
//
// Silenzi voluti: il «tec» (s05, s16); la prova sui Massi, dove si ascoltano le zampe (s07-s09); Rocco che si siede (s12:
// il silenzio è quello che porta lui); la frase che cade e «Tu almeno vai da qualche parte» (s19-s20); la zampa di Zara
// che non suona (s22-s23a).

import { type Nota, type Sezione, type SezioneBrano, suona } from "../../audio/partitura";
import { CERVARA, PASSI_ROCCO, ZARA } from "../../audio/temi";

/** Il tema di Zara lento il doppio: quel che ha imparato sui Massi. */
const ZARA_LENTA: Nota[] = ZARA.map(([b, d, m]) => [b * 2, d * 2, m]);

const SEZIONI: (Sezione | SezioneBrano)[] = [
  // Rivalba dall'alto, l'acqua, i Massi
  { da: "s01a", a: "s01b", brano: { id: "acqua-e-notte", sezione: "acqua", vol: 0.38, entra: 1.5, esce: 2.5 } },
  // la lince sul masso più alto: il suo tema, la prima volta
  { da: "s02", a: "s02", bpm: 62, accordi: ["Dmaj9", "G", "Bm", "A"], bpa: 4, arpa: "rado", melodia: CERVARA.slice(0, 8), attacco: 1, vel: 0.65, ritardo: 0.6 },
  { da: "s03", a: "s03", bpm: 72, accordi: ["G", "D", "A", "D"], bpa: 4, basso: PASSI_ROCCO, vel: 0.7, ritardo: 1.2 },
  // scende a salutarli; i ciuffi
  { da: "s04", a: "s04", bpm: 64, accordi: ["D", "Bm", "G", "A"], bpa: 4, arpa: "salita", melodia: CERVARA, attacco: 4, vel: 0.6, ritardo: 1.2 },
  // s05: il «tec», da solo
  { da: "s06", a: "s06", ritardo: 1, brano: { id: "due-mondi", sezione: "gioco", vol: 0.28, entra: 1, esce: 2.5 } },
  // s07-s09: le zampe che suonano, quelle che no, il camoscio
  { da: "s10", a: "s10", ritardo: 6, brano: { id: "due-mondi", sezione: "sottovoce", vol: 0.28, entra: 1.5, esce: 2.5 } },
  // la sera; quando arriva Rocco la musica smette
  { da: "s11a", a: "s11b", ritardo: 1, brano: { id: "acqua-e-notte", sezione: "ricordo", vol: 0.38, entra: 1.5, esce: 3 } },
  { da: "s13", a: "s13", ritardo: 1.3, brano: { id: "acqua-e-notte", sezione: "riva", vol: 0.32, entra: 1.5, esce: 3 } },
  { da: "s14", a: "s14", bpm: 62, accordi: ["G", "D", "Bm", "A"], bpa: 4, arpa: "rado", melodia: CERVARA.slice(0, 12), attacco: 1, vel: 0.55 },
  { da: "s15a", a: "s15b", ritardo: 1.3, brano: { id: "acqua-e-notte", sezione: "lume", vol: 0.34, entra: 1.5, esce: 3 } },
  // s16: tec, tec; e qualcuno che russa
  { da: "s17", a: "s18", ritardo: 1, brano: { id: "acqua-e-notte", sezione: "largo", vol: 0.32, entra: 2, esce: 3.5 } },
  // s19-s20: silenzio. Poi la fila si rovescia
  { da: "s21", a: "s21", ritardo: 1.5, brano: { id: "due-mondi", sezione: "commiato", vol: 0.3, entra: 2, esce: 3 } },
  // sui Massi, di notte, una tigre come la sera: il suo tema, lento
  { da: "s23b", a: "s23b", bpm: 66, accordi: ["D", "Bm", "G", "A"], bpa: 4, arpa: "salita", melodia: ZARA_LENTA, attacco: 1, vel: 0.6, ritardo: 1.5 },
  { da: "s24", a: "s25", ritardo: 1.2, brano: { id: "due-mondi", sezione: "insieme", vol: 0.32, entra: 1.5, esce: 3 } },
  // i due riflessi: i due temi, uno per parte, che si spengono prima della domanda
  { da: "s26", a: "s26", bpm: 60, accordi: ["D", "G", "Bm", "A", "D", "G", "A", "D"], bpa: 4, arpa: "salita", melodia: ZARA_LENTA, attacco: 2, controcanto: CERVARA, attaccoControcanto: 3, vel: 0.6, ritardo: 1 },
  { da: "s28", a: "s28", brano: { id: "acqua-e-notte", sezione: "buonanotte", vol: 0.4, entra: 1.5, esce: 2 } },
];

/** Tutta la musica dell'episodio: le sezioni, suonate dal suonatore del motore. */
export const musicaEp03 = suona(SEZIONI);

export default musicaEp03;
