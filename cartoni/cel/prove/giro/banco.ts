// cartoni/cel/prove/giro/banco.ts — il banco: un personaggio fermo, e la vista che gli gira attorno mezzo grado per fotogramma.
//
//   CHI=bufalo npx tsx cartoni/cel/gira.ts --prova cartoni/cel/prove/giro/banco.ts --larghezza 960 && python3 cartoni/cel/prove/giro/scatti.py
//
// Niente respira e niente soffia: se fra un fotogramma e l'altro qualcosa scatta, è un segno che non sa girare.

import type { Attore, Prova, Regia } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { giraPosa } from "../../set/proietta";

const G = Math.PI / 180;
/** Chi sale sul banco, e quanto grande: tutti riempiono più o meno lo stesso quadro. */
const CHI = process.env.CHI ?? "rocco";
const SCALA = Number(process.env.SCALA ?? (CHI === "zara" ? 1.5 : 1));
const regia: Regia = {
  luogo: "giro_prova",
  tagli: [{ fino: 99, fuoco: "tutto", primoPiano: false }],
  camera: () => ({ x: 960, y: 540, z: 1 }),
  luce: () => ({ ...LUCI.giorno, polline: 0, raggi: 0 }),
  cose: () => [{ tipo: "giro_dietro", piano: "dietro", dati: null }],
  // la camera del set: è lì che i pezzi cambiano posto piano
  attori: (i): Attore[] => [
    { chi: CHI, x: 960, y: 900, scala: SCALA, posa: giraPosa({ yaw: 0, testaYaw: 0, sorriso: 0.3, resp: 0 }, i.t * 12 * G, { lontana: 1600, alto: 240, lato: 0, mano: 1 }) },
  ],
};
export const prova: Prova = { durata: 30, regia };
