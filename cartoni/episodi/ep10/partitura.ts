// cartoni/episodi/ep10/partitura.ts — la musica di «ep10 — Il Luogo sepolto».
//
// I brani scelti da Ray (cartoni/brani), a tagli; in codice i temi piccoli: il passo di Rocco nella fila, e nel nodo
// piatto la corda. Sopra c'è il brusio della città, che va dritto: la musica sta con quello che c'è sotto.
//
// Silenzi voluti: la nebbia, all'inizio, si ascolta (s01); l'erba posata (s05); «Appoggia», dove non succede niente
// (s06); la matta che fa muro, senza respirare (s10); Rocco che rallenta, e il brusio che si spegne (s14); il corno
// finché non entra (s15); la prima zampa accanto all'altra (s16); l'ultima, finché il tiepido non risponde (s21).

import { type Sezione, type SezioneBrano, suona } from "../../audio/partitura";
import { CORDA, PASSI_ROCCO, ZARA } from "../../audio/temi";

const SEZIONI: (Sezione | SezioneBrano)[] = [
  // le mura
  { da: "s01", a: "s01", ritardo: 13, brano: { id: "tempesta-e-riparo", sezione: "nubi", vol: 0.28, entra: 3, esce: 4 } },
  // la crepa che fuma
  { da: "s02", a: "s02", ritardo: 6, brano: { id: "acqua-e-notte", sezione: "riva", vol: 0.28, entra: 2, esce: 3 } },
  { da: "s03", a: "s03", bpm: 72, accordi: ["Bm", "G", "Bm", "A"], bpa: 4, basso: PASSI_ROCCO, vel: 0.5, ritardo: 1.5 },
  // il muro respira
  { da: "s04", a: "s04", ritardo: 1.5, brano: { id: "acqua-e-notte", sezione: "largo", vol: 0.34, entra: 2, esce: 3 } },
  { da: "s07", a: "s07", ritardo: 1, brano: { id: "due-mondi", sezione: "cammino", vol: 0.3, entra: 1.5, esce: 4 } },
  { da: "s08", a: "s08", ritardo: 6, brano: { id: "acqua-e-notte", sezione: "ricordo", vol: 0.34, entra: 1.5, esce: 3 } },
  // chi controlla
  { da: "s09", a: "s09", ritardo: 1, brano: { id: "tempesta-e-riparo", sezione: "pioggia", vol: 0.26, entra: 2, esce: 4 } },
  { da: "s11", a: "s11", ritardo: 1.5, brano: { id: "due-mondi", sezione: "sottovoce", vol: 0.28, entra: 2, esce: 3 } },
  // la nuvola si raddrizza, e la città è un'altra città
  { da: "s12", a: "s13", ritardo: 3, brano: { id: "acqua-e-notte", sezione: "acqua", vol: 0.34, entra: 2, esce: 3 } },
  // il tiepido sale lungo lo storto
  { da: "s15", a: "s15", ritardo: 7.5, brano: { id: "acqua-e-notte", sezione: "lume", vol: 0.38, entra: 2, esce: 3.5 } },
  // la terza zampa
  { da: "s17", a: "s17", bpm: 60, accordi: ["D", "G", "Bm", "A"], bpa: 4, arpa: "rado", melodia: ZARA, attacco: 1, basso: PASSI_ROCCO, vel: 0.5, ritardo: 1.5 },
  { da: "s18", a: "s18", ritardo: 1, brano: { id: "acqua-e-notte", sezione: "ritorno", vol: 0.34, entra: 2, esce: 4 } },
  // il nodo che tiene solo il posto
  { da: "s19", a: "s19", bpm: 60, accordi: ["G", "D", "Bm", "A"], bpa: 4, arpa: "rado", melodia: CORDA, attacco: 2, vel: 0.55, ritardo: 1.5 },
  { da: "s20", a: "s20", ritardo: 0.5, brano: { id: "due-mondi", sezione: "commiato", vol: 0.34, entra: 1.5, esce: 3.5 } },
  // il tiepido risponde
  { da: "s21", a: "s21", ritardo: 16, brano: { id: "acqua-e-notte", sezione: "buonanotte", vol: 0.38, entra: 3, esce: 2 } },
];

export default suona(SEZIONI);
