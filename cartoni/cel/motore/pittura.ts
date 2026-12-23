// cartoni/cel/motore/pittura.ts — il pennello dei fondali: setole, non riempimenti.
//
// Uno strato è fatto di migliaia di pennellate, dipinte una volta sola all'avvio.

import { clamp, mix } from "./numeri";

/** Colori lungo un asse: [posizione 0…1, colore]. */
export type Sfumatura = readonly (readonly [number, string])[];

export function sfuma(st: Sfumatura, u: number): string {
  for (let i = 0; i < st.length - 1; i++) {
    if (u <= st[i + 1][0]) return mix(st[i][1], st[i + 1][1], clamp((u - st[i][0]) / (st[i + 1][0] - st[i][0])));
  }
  return st[st.length - 1][1];
}

/** Una pennellata: cinque fili di setole paralleli, col colore che varia appena. `r` è il dado dello strato. */
export function pennellata(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  l: number,
  w: number,
  a: number,
  col: string,
  r: () => number,
  al = 0.8,
): void {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.lineCap = "round";
  const n = 5;
  for (let i = 0; i < n; i++) {
    const o = (i / (n - 1) - 0.5) * w;
    c.strokeStyle = mix(col, r() < 0.5 ? "#ffffff" : "#1d2430", r() * 0.09);
    c.globalAlpha = al * (0.6 + r() * 0.4);
    c.lineWidth = (w / n) * 1.7;
    const s = (r() - 0.5) * l * 0.25;
    c.beginPath();
    c.moveTo(-l / 2 + s, o);
    c.quadraticCurveTo(0, o + (r() - 0.5) * w * 0.6, l / 2 + s * 0.6, o);
    c.stroke();
  }
  c.restore();
}
