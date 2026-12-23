// cartoni/cel/cast/artiglio/index.ts — Artiglio, il falco esattore.
//
// Comanda la scheda (saga/bible/comprimari/artiglio.md, «Morfologia di reference»): compatto, spalle da picchiata,
// dorso ardesia, petto crema barrato, coda a bande nette; IL SEGNO: una remigante primaria SINISTRA
// bianca, una sola. Occhi gialli cerchiati di scuro, artigli lucidi e troppo lunghi; da fermo tiene le
// ali semi-aperte. In volo: `busto: 1, ali: 1, raccolte: 1, colpo: battito(fase)` (cecca/ali.ts).
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { type Livrea, uccello } from "./corpo";
import type { PosaUccello } from "./posa";

export type PosaArtiglio = PosaUccello;
const LUI: Livrea = {
  dorso: "#4a5560", dorso2: "#5b6773", petto: "#ecdfc2", barre: "#8a6a4a", testa: "#3e4853", mustacchi: "#2b333c", gola: "#ecdfc2", ink: "#1b2026",
  penne: "#5b6773", filo: "rgba(24,30,36,.6)", coda: "#5b6671", bande: "#2f3841",
  becco: "#4a4f57", cera: "#d8a020", zampa: "#d8a020", unghia: 1.5,
  iride: "#d8a020", iride2: "#8a5a10", contorno: "#1f252b", occhio: 1.12, pup: 0.46,
  spalle: 1.14, uncino: 1, beccoLungo: 0.9, braccio: 66, mano: 128, corda: 58, codaLunga: 84, riposo: 0.3,
  diversa: { quale: 1, colore: "#f6f3ea" },
};
export const pupazzo: Pupazzo<PosaArtiglio> = { id: "artiglio", scala: 1.3, disegna: (pn: Penna, posto: Posto, posa: PosaArtiglio) => uccello(pn, posto, posa, LUI) };
