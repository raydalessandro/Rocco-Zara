// cartoni/cel/motore/cinepresa.ts — quello che gira.ts chiama dentro la pagina.
//
// Riceve fotogrammi fatti di dati e restituisce immagini. Non sa niente di regia,
// di episodi o di voci.

import type { Fotogramma } from "./contratti";
import { type Disegni, Palco } from "./palco";

/** `carattere`: il font di casa, serve solo alle scene coi titoli. */
export function monta(disegni: Disegni, carattere?: string): void {
  let palco: Palco | null = null;
  const immagine = (f: Fotogramma, larghezza: number, etichetta?: string): string => {
    if (!palco || palco.canvas.width !== larghezza) {
      const c = document.createElement("canvas");
      c.width = larghezza;
      c.height = Math.round((larghezza * 9) / 16);
      palco = new Palco(c, disegni);
    }
    palco.disegna(f);
    if (etichetta) {
      const X = palco.canvas.getContext("2d")!;
      const h = larghezza / 26;
      X.setTransform(1, 0, 0, 1, 0, 0);
      X.font = `600 ${h}px sans-serif`;
      X.fillStyle = "rgba(20,14,16,.7)";
      X.fillRect(0, 0, X.measureText(etichetta).width + h, h * 1.5);
      X.fillStyle = "#fff";
      X.fillText(etichetta, h / 2, h * 1.1);
    }
    return palco.canvas.toDataURL("image/jpeg", 0.93);
  };
  const pronto = carattere
    ? new FontFace("Fraunces", `url(${carattere})`, { weight: "300 700" }).load().then((f) => void document.fonts.add(f))
    : Promise.resolve();
  (globalThis as unknown as { CEL: unknown }).CEL = { immagine, pronto };
}
