// cartoni/cel/cast/toraki/index.ts — Toraki, il fratello: la tigre bianca.
//
// Comanda la scheda (saga/bible/toraki.md, «Morfologia di reference»): bianco caldo, strisce carbone RADE
// e larghe (l'inverso di Zara), più grande di lei di un quarto abbondante; IL SEGNO: sul fianco
// SINISTRO una striscia sola che si interrompe a metà, netta. Occhi di giada, fermi, palpebre basse;
// la coda bassa e quasi immobile. Il nodo: `annoda` e `giro: giroDoppio(t, …)`.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { TAU, clamp, liscio } from "../../motore/numeri";
import { type MantoFelino, felino } from "../leonessa/corpo";
import { type PosaFelino, SCALE } from "../leonessa/posa";

export type PosaToraki = PosaFelino;

/** Il polso che gira due volte quando annoda, da `da`: due giri in `dura` secondi, poi fermo. */
export const giroDoppio = (t: number, da: number, dura = 1.8): number => liscio(clamp((t - da) / dura)) * 2 * TAU;

const LUI: MantoFelino = {
  pelo: "#f2efe8",
  chiaro: "#fdfbf6",
  scuro: "#b9b2a8",
  ink: "#2c2a2b",
  striscia: "#3a3a3c",
  naso: "#c9948a",
  iride: "#6f8f7a",
  iride2: "#34493e",
  pup: 0.42,
  calma: 0.27,
  spalle: 1.12,
  testa: 0.68,
  fiocco: false,
  codaPunta: "#3a3a3c",
  schiena: [
    // la destra
    [[[0.08, 0.05], [0.11, -0.9], [0.08, -1.7]], 14],
    [[[0.27, 0.1], [0.3, -0.9], [0.27, -1.75]], 14],
    [[[0.46, 0], [0.48, -1], [0.45, -1.8]], 14],
    [[[0.63, 0.05], [0.64, -1], [0.61, -1.7]], 14],
    [[[0.8, 0], [0.79, -1.1], [0.76, -2.0]], 14],
    [[[0.94, -0.2], [0.93, -1.1], [0.9, -1.9]], 12],
    // la sinistra: la terza parte dal dorso e muore a mezzo costato
    [[[0.03, 0.2], [0.06, 1], [0.03, 1.6]], 13],
    [[[0.19, 0.15], [0.22, 1], [0.19, 1.8]], 14],
    [[[0.4, 0.05], [0.405, 0.4], [0.41, 0.86]], 16, [0.3, 1]],
    [[[0.58, 0.15], [0.59, 1], [0.56, 1.8]], 14],
    [[[0.72, 0.1], [0.72, 1.1], [0.69, 1.8]], 14],
    [[[0.87, 0.1], [0.86, 1.1], [0.83, 2.0]], 13],
  ],
  zampe: [
    [[[[0.2, 0.4], [0.24, 1.3], [0.22, 2.3]], 12], [[[0.46, 0.6], [0.49, 1.5], [0.47, 2.4]], 11]],
    [[[[0.42, 0], [0.45, 1], [0.42, 2]], 11], [[[0.64, 0.2], [0.66, 1.1], [0.64, 2.1]], 10]],
    [[[[0.16, 0.4], [0.2, 1.2], [0.18, 2.1]], 12], [[[0.38, 0.5], [0.41, 1.4], [0.39, 2.4]], 11], [[[0.66, 0.9], [0.67, 1.9]], 8]],
    [[[[0.36, 0.3], [0.39, 1.1], [0.37, 2.1]], 11], [[[0.58, 0], [0.6, 1], [0.58, 2]], 10]],
  ],
  coda: [[0.14, 12], [0.32, 12], [0.5, 12], [0.68, 12]],
  righe: [
    [[[0, 30], [1, 42], [0, 56]], 10],
    [[[-18, 42], [-24, 54], [-38, 62]], 11],
    [[[19, 43], [27, 55], [42, 61]], 11],
    [[[-58, 42], [-74, 40], [-88, 32]], 11],
    [[[60, 40], [76, 38], [90, 30]], 11],
    [[[-62, 12], [-76, 0], [-76, -18]], 12],
    [[[62, 10], [77, -2], [75, -20]], 12],
    [[[-120, 46], [-150, 50], [-180, 46]], 14],
    [[[110, 30], [138, 34], [166, 28]], 14],
    [[[-112, 8], [-142, 12], [-172, 8]], 13],
    [[[124, 0], [150, 4], [174, -4]], 13],
  ],
};

export const pupazzo: Pupazzo<PosaToraki> = {
  id: "toraki",
  scala: SCALE.toraki,
  // la coda resta bassa e quasi ferma; le orecchie lavorano al posto suo
  disegna: (pn: Penna, posto: Posto, posa: PosaToraki) => felino(pn, posto, { collo: 0.12, sorriso: 0.02, ...posa, cordone: 0 }, LUI),
};
