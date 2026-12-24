// Il set: orizzonte, terreno, piante dietro le figure e le loro ombre. I luoghi in volume stanno in set/mondi.ts.
import type { Inserto } from "../motore/contratti";
import { aSchermo } from "../set/mondo";
import { MONDI } from "../set/mondi";
import type { Quadro3D } from "../set/proietta";

export const inserto: Inserto<Quadro3D | null> = {
  id: "giro_dietro",
  disegna(pn, dati, f) {
    if (dati) return MONDI[dati.luogo].dietro(pn.c, dati, f);
    // il banco: un fondo liscio, così ogni scatto è della figura
    aSchermo(pn.c, () => {
      pn.c.fillStyle = "#d3e0cf";
      pn.c.fillRect(0, 0, 1920, 1080);
    });
  },
};
