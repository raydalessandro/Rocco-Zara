// I colori di Rocco: le tre ancore della scheda (saga/bible/rocco.md) e quello che ne discende.
// Il caldo e il freddo li mette la luce, non questi.
import { mix } from "../../motore/numeri";

export const ANCORE = { pelle: "#8a8378", chiara: "#a29a8d", occhi: "#5a4632" } as const;

export interface Colori {
  base: string;
  chiaro: string;
  lontana: string;
  unghia: string;
  corno: string;
  dentro: string;
  /** quello che gli sta addosso (il fango): si dipinge per ultimo dentro ogni pezzo */
  addosso?: (c: CanvasRenderingContext2D) => void;
  /** lo stesso per le orecchie, che la brina non prende */
  sulleOrecchie?: (c: CanvasRenderingContext2D) => void;
}
export const FANGO = { scuro: "#6f5b47", chiaro: "#8f7a5f", fondo: "#54453a" } as const;
export const INK = "#35291f";
/** La piega della pelle: inchiostro leggero. */
export const PIEGA = "rgba(62,48,38,.62)";
export const OMBRA = "rgb(184,164,172)";

const ASCIUTTO: Colori = {
  base: ANCORE.pelle,
  chiaro: ANCORE.chiara,
  lontana: mix(ANCORE.pelle, "#3c3a44", 0.2),
  unghia: "#cfc3ad",
  corno: "#d3c19f",
  dentro: "#a98579",
};
/** Bagnato la pelle si scurisce e si raffredda appena; il corno e le unghie meno. */
export const colori = (bagnato = 0): Colori => {
  if (bagnato <= 0) return ASCIUTTO;
  const giu = (h: string, k: number) => mix(h, "#2f3038", k * Math.min(1, bagnato));
  return {
    base: giu(ASCIUTTO.base, 0.19),
    chiaro: giu(ASCIUTTO.chiaro, 0.2),
    lontana: giu(ASCIUTTO.lontana, 0.19),
    unghia: giu(ASCIUTTO.unghia, 0.1),
    corno: giu(ASCIUTTO.corno, 0.1),
    dentro: giu(ASCIUTTO.dentro, 0.2),
  };
};
