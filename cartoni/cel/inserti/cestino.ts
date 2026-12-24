// Una cesta di vimini sola, di quelle dei banchi: la muove la regia (cade, scivola, galleggia; ep05 s09-s14).
// (x, y) è il centro del fondo, e lì attorno gira. L'ombra la mette chi la posa.
import type { Fotogramma, Inserto, NomeLuce, Penna } from "../motore/contratti";
import { cesta, rotolo } from "../luoghi/forterocca/comune/banchi";
import { figurina } from "../luoghi/soglia/comune/figurina";
import { tono } from "../luoghi/soglia/comune/tavolozza";
import { TAU, clamp, dado, mix } from "../motore/numeri";
import { pennellata } from "../motore/pittura";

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

/** La bocca di una cesta vuota: il vimini di dentro, in ombra, e l'orlo di dietro. Si vede anche quando rotola. */
function bocca(c: CanvasRenderingContext2D, l: NomeLuce, x: number, y: number, w: number): void {
  const t = tono(l);
  const r = dado(4177);
  const f = new Path2D();
  f.ellipse(x, y + 4, w / 2 - 3, w * 0.15, 0, 0, TAU);
  c.fillStyle = t("#46301f");
  c.fill(f);
  c.save();
  c.clip(f);
  for (let i = 0; i < 70; i++) {
    const v = r();
    pennellata(c, x + (r() - 0.5) * w, y - w * 0.13 + v * w * 0.2, w * 0.08, w * 0.024, (r() - 0.5) * 0.2, t(mix("#8d683f", "#4d3622", clamp(v * 1.5))), r, 0.8);
  }
  c.restore();
  c.strokeStyle = t("#a87f4b");
  c.lineWidth = w * 0.04;
  c.beginPath();
  c.ellipse(x, y + 4, w / 2 - 3, w * 0.15, 0, Math.PI, TAU);
  c.stroke();
}
function cestino({ c }: Penna, { x, y, w = 190, gira = 0, piena = "niente", seme = 1 }: DatiCestino, f: Fotogramma): void {
  figurina(c, f.fondale, {
    id: `cestino ${piena} ${seme}`, w: 380, h: 330, px: 190, py: 300,
    dipingi(k, l) {
      if (piena === "corde") rotolo(k, l, 190, 132, 280, seme + 5);
      if (piena === "niente") bocca(k, l, 190, 114, 300);
      cesta(k, l, 190, 300, 300, seme, piena === "niente" ? undefined : TINTE[piena]);
    },
  }, x, y, w / 300, gira);
}
export const inserto: Inserto<DatiCestino> = { id: "cestino", disegna: cestino };
