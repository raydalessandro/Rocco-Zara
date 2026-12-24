// s11 · Un gioco di sacche (p.6): a piombo, come un tavolo da gioco. Castagne, castagne; la terza sta sotto il banco grande, accanto
// all'ombra di Rocco.
import { SACCHE } from "../../../cel/luoghi/orlo_piombo";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, luceDi, sacco } from "./comune";

const [A, C, B] = SACCHE;
export const regia: Regia = recita(
  {
    luogo: "orlo_piombo",
    ...luceDi("s11"),
    cielo: 1,
    mondoDa: 220,
    tagli: [{ fino: 6.3, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => perTaglio(i, [{ da: [1760, 960, 0.76], a: [1760, 960, 0.76] }, { da: [2360, 760, 1.25], a: [2370, 750, 1.38], morbida: true }]),
    meteo: () => ({ vento: 0.15 }),
    attori: (): Attore[] => [],
    cose: (i: Istante): Cosa[] => {
      const { t } = i;
      const apre = rampa(t, 1, 1.7);
      const scuote = rampa(t, 2.8, 3.4);
      const trema = Math.sin(t * 26) * 0.12 * scuote * (1 - rampa(t, 4.2, 4.6));
      const u = (t - alla(i, "quella vera") - 0.3) / 1.4;
      const pedina = (chi: string, x: number, y: number, gira: number, seme?: number): Cosa => ({ tipo: "pedina", piano: "davanti", dati: { chi, x, y, gira, seme } });
      return [
        sacco(A[0], A[1], { scala: 0.78, dallalto: true, aperto: apre, dentro: "castagne" }),
        sacco(B[0] + trema * 30, B[1], { scala: 0.78, dallalto: true, gira: trema, aperto: scuote, dentro: "castagne" }),
        sacco(C[0], C[1], { scala: 0.78, dallalto: true, lampo: u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0 }),
        pedina("cecca", A[0] - 110, A[1] + 30, -0.2 + 0.35 * apre * Math.sin(t * 5)),
        pedina("biscia", B[0] + 150, B[1] + 40, 3.3 + trema),
        pedina("rocco", 2790, 760, 2.95),
        pedina("zara", 2600, 1010, 3.6),
        pedina("gente", 900, 900, 0.3, 1),
        pedina("gente", 2060, 1240, -1.4, 3),
        pedina("gente", 1960, 640, 2.2, 5),
        pedina("gente", 1010, 1430, -0.8, 6),
      ];
    },
  },
  {},
);
