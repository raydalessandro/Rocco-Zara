// cartoni/cel/cast/gracchio/index.ts — il gracchio di montagna: nero, il becco giallo, le zampe rosse.
// Gira sopra Forterocca e sta sulle Pietre Incise. Per il giro in tondo: `inTondo` di artiglio/posa.ts.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { type Livrea, uccello } from "../artiglio/corpo";
import type { PosaUccello } from "../artiglio/posa";

export type PosaGracchio = PosaUccello;
const LUI: Livrea = {
  dorso: "#262a33", dorso2: "#343a46", petto: "#2c313b", testa: "#262a33", ink: "#0f1116",
  penne: "#343a46", filo: "rgba(120,140,165,.55)", coda: "#262a33",
  becco: "#e2b73c", zampa: "#c4503a", unghia: 0.7,
  iride: "#6a4a2c", iride2: "#2c1d10", contorno: "#3a414e", occhio: 1.05, pup: 0.6,
  spalle: 0.92, uncino: 0.25, beccoLungo: 1.05, braccio: 58, mano: 98, corda: 62, codaLunga: 78, riposo: 0,
};
export const pupazzo: Pupazzo<PosaGracchio> = { id: "gracchio", scala: 0.78, disegna: (pn: Penna, posto: Posto, posa: PosaGracchio) => uccello(pn, posto, posa, LUI) };
