// Prova a 360 gradi: orizzonte, terreno, piante dietro le figure e le loro ombre. Vedi luoghi/giro_prova/mondo.ts.
import type { Inserto } from "../motore/contratti";
import { dietro } from "../luoghi/giro_prova/mondo";
import type { Quadro3D } from "../prove/giro/proietta";

export const inserto: Inserto<Quadro3D | null> = { id: "giro_dietro", disegna: (pn, dati, f) => dietro(pn.c, dati, f) };
