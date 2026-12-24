// Il set: orizzonte, terreno, piante dietro le figure e le loro ombre. I luoghi in volume stanno in set/mondi.ts.
import type { Inserto } from "../motore/contratti";
import { MONDI } from "../set/mondi";
import type { Quadro3D } from "../set/proietta";

export const inserto: Inserto<Quadro3D> = { id: "giro_dietro", disegna: (pn, dati, f) => MONDI[dati.luogo].dietro(pn.c, dati, f) };
