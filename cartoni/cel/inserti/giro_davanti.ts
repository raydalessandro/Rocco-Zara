// Prova a 360 gradi: l'erba e il polline davanti alle figure. Vedi luoghi/giro_prova/mondo.ts.
import type { Inserto } from "../motore/contratti";
import { davanti } from "../luoghi/giro_prova/mondo";
import type { Quadro3D } from "../prove/giro/proietta";

export const inserto: Inserto<Quadro3D> = { id: "giro_davanti", disegna: (pn, dati, f) => davanti(pn.c, dati, f) };
