// cartoni/cel/prove/giro/banco.ts — il banco: Rocco e Zara fermi, e la vista che gli gira attorno mezzo grado per fotogramma.
//
//   npx tsx cartoni/cel/gira.ts --prova cartoni/cel/prove/giro/banco.ts --larghezza 960 && python3 cartoni/cel/prove/giro/scatti.py
//
// Niente respira e niente soffia: se fra un fotogramma e l'altro qualcosa scatta, è un segno che non sa girare.

import type { Attore, Prova, Regia } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { giraPosa } from "../../set/proietta";

const G = Math.PI / 180;
const regia: Regia = {
  luogo: "giro_prova",
  tagli: [{ fino: 99, fuoco: "tutto", primoPiano: false }],
  camera: () => ({ x: 960, y: 540, z: 1 }),
  luce: () => ({ ...LUCI.giorno, polline: 0, raggi: 0 }),
  cose: () => [{ tipo: "giro_dietro", piano: "dietro", dati: null }],
  attori: (i): Attore[] => {
    const giro = i.t * 12 * G;
    return [
      // la camera del set: è lì che i pezzi cambiano posto piano
      { chi: "rocco", x: 520, y: 900, posa: giraPosa({ yaw: 0, testaYaw: 0, sorriso: 0.3, resp: 0 }, giro, { lontana: 1500, alto: 230, lato: 0, mano: 1 }) },
      { chi: "zara", x: 1420, y: 900, scala: 1.5, posa: giraPosa({ yaw: 0, testaYaw: 0, sorriso: 0.3, resp: 0 }, giro, { lontana: 1700, alto: 250, lato: 0, mano: 1 }) },
    ];
  },
};
export const prova: Prova = { durata: 30, regia };
