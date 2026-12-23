// Le schegge e la polvere del ramo che esplode. `u`: secondi dal CRACK.
import type { Inserto, Penna } from "../motore/contratti";
import { tratto } from "../motore/inchiostro";
import { TAU, dado } from "../motore/numeri";

/** `x`, `y`: dove si spezza (senza, è il punto di s12). */
export interface DatiSchegge {
  u: number;
  x?: number;
  y?: number;
}

function schegge(pn: Penna, { u, x: cx = 1835, y: cy = 1258 }: DatiSchegge): void {
  const { c } = pn;
  c.translate(cx - 1835, cy - 1258);
  if (u < 0 || u > 1.3) return;
  const r = dado(91);
  for (let i = 0; i < 30; i++) {
    const a = -Math.PI * (0.08 + r() * 0.84),
      v = 420 + r() * 760,
      x = 1835 + (r() - 0.5) * 70 + Math.cos(a) * v * u,
      y = 1246 + Math.sin(a) * v * u + 1500 * u * u,
      l = 9 + r() * 24,
      g = r() * TAU + u * (r() - 0.5) * 24;
    if (y > 1290) continue;
    tratto(
      c,
      [
        [x - Math.cos(g) * l, y - Math.sin(g) * l],
        [x, y],
        [x + Math.cos(g) * l, y + Math.sin(g) * l],
      ],
      7,
      r() < 0.5 ? "#e8cf9f" : "#8a6848",
      [0.4, 0.4],
    );
  }
  for (let i = 0; i < 12; i++) {
    const x = 1835 + (r() - 0.5) * 260 * (1 + u * 1.5),
      y = 1256 - r() * 50 * u - 14;
    c.fillStyle = `rgba(240,222,176,${0.34 * (1 - u / 1.3)})`;
    c.beginPath();
    c.ellipse(x, y, (20 + r() * 30) * (0.5 + u * 1.4), (12 + r() * 16) * (0.5 + u * 1.4), 0, 0, TAU);
    c.fill();
  }
}

export const inserto: Inserto<DatiSchegge> = { id: "schegge", disegna: schegge };
