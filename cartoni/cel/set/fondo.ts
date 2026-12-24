// cartoni/cel/set/fondo.ts — il set dipinto: quello che sta dietro alle figure, e quello che sta tra l'una e l'altra e davanti.
//
// Sono due inserti, ma del motore: li mette `proietta` da sé. I luoghi in volume (`luoghi/<id>/mondo.ts`, che esporta `mondo`)
// glieli passa gira.ts, solo quelli che la scena usa.

import type { Inserto } from "../motore/contratti";
import { type Volume, aSchermo, creaMondo } from "./mondo";
import type { Quadro3D } from "./proietta";

export function fondo(volumi: Readonly<Record<string, Volume>>): Record<"giro_dietro" | "giro_davanti", Inserto<never>> {
  const mondi = Object.fromEntries(Object.entries(volumi).map(([id, v]) => [id, creaMondo(v)]));
  const dietro: Inserto<Quadro3D | null> = {
    id: "giro_dietro",
    disegna(pn, dati, f) {
      if (dati) return mondi[dati.luogo].dietro(pn.c, dati, f);
      // il banco: un fondo liscio, così ogni scatto è della figura
      aSchermo(pn.c, () => {
        pn.c.fillStyle = "#d3e0cf";
        pn.c.fillRect(0, 0, 1920, 1080);
      });
    },
  };
  const davanti: Inserto<Quadro3D> = { id: "giro_davanti", disegna: (pn, dati, f) => mondi[dati.luogo].davanti(pn.c, dati, f) };
  return { giro_dietro: dietro, giro_davanti: davanti };
}
