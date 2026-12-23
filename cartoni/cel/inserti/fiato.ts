// cartoni/cel/inserti/fiato.ts — il fiato nell'aria fredda: una nuvoletta che esce dal muso, si allarga e si scioglie (ep02 p.3).
import type { Inserto, Penna } from "../motore/contratti";
import { clamp, dado, lerp } from "../motore/numeri";

export interface DatiFiato {
  /** il muso: da dove esce */
  x: number;
  y: number;
  /** un respiro intero, 0…1; fuori da lì non c'è niente */
  u: number;
  /** da che parte va: 1 destra, −1 sinistra */
  verso?: 1 | -1;
  /** quanto è grande (1 = Rocco) */
  grande?: number;
}

function fiato({ c }: Penna, { x, y, u, verso = 1, grande = 1 }: DatiFiato): void {
  if (u <= 0 || u >= 1) return;
  const r = dado(1721);
  c.save();
  for (let i = 0; i < 16; i++) {
    // esce un po' alla volta, e ogni pezzo rallenta e sale
    const q = clamp((u - r() * 0.28) / 0.72);
    const via = 1 - Math.pow(1 - q, 2.2);
    const R = grande * lerp(10, 40 + r() * 34, via);
    const px = x + verso * grande * (via * (90 + r() * 120));
    const py = y + grande * ((r() - 0.5) * 70 * via - 46 * q * q);
    if (q <= 0) continue;
    const g = c.createRadialGradient(px, py, 0, px, py, R);
    const a = 0.5 * clamp(q * 6) * Math.pow(1 - q, 1.2);
    g.addColorStop(0, `rgba(228,236,250,${a})`);
    g.addColorStop(0.55, `rgba(228,236,250,${a * 0.6})`);
    g.addColorStop(1, "rgba(228,236,250,0)");
    c.fillStyle = g;
    c.fillRect(px - R, py - R, R * 2, R * 2);
  }
  c.restore();
}

export const inserto: Inserto<DatiFiato> = { id: "fiato", disegna: fiato };
