// Il set: l'erba e l'aria davanti alle figure. I luoghi in volume stanno in set/mondi.ts.
import type { Inserto } from "../motore/contratti";
import { MONDI } from "../set/mondi";
import type { Quadro3D } from "../set/proietta";

export const inserto: Inserto<Quadro3D> = { id: "giro_davanti", disegna: (pn, dati, f) => MONDI[dati.luogo].davanti(pn.c, dati, f) };
