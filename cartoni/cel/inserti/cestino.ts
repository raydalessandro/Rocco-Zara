// Una cesta di vimini sola, di quelle dei banchi: la muove la regia (cade, scivola, galleggia; ep05 s09-s14).
// (x, y) è il centro del fondo, e lì attorno gira. L'ombra la mette chi la posa.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { cesta, rotolo } from "../luoghi/forterocca/comune/banchi";
import { figurina } from "../luoghi/soglia/comune/figurina";

export interface DatiCestino {
  x: number;
  y: number;
  /** quanto è larga (quelle dei banchi: 150-220) */
  w?: number;
  gira?: number;
  piena?: "pesce" | "corde" | "castagne" | "niente";
  seme?: number;
}
const TINTE = { pesce: ["#b9c8d2", "#8fa3b2", "#dfe8ec"], corde: ["#cda56c", "#a88657", "#e0c592"], castagne: ["#5f3320", "#83462a", "#a9653a"] } as const;

function cestino({ c }: Penna, { x, y, w = 190, gira = 0, piena = "niente", seme = 1 }: DatiCestino, f: Fotogramma): void {
  figurina(c, f.fondale, {
    id: `cestino ${piena} ${seme}`, w: 380, h: 330, px: 190, py: 300,
    dipingi(k, l) {
      if (piena === "corde") rotolo(k, l, 190, 132, 280, seme + 5);
      cesta(k, l, 190, 300, 300, seme, piena === "niente" ? undefined : TINTE[piena]);
    },
  }, x, y, w / 300, gira);
}
export const inserto: Inserto<DatiCestino> = { id: "cestino", disegna: cestino };
