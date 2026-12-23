// cartoni/cel/inserti/foglia.ts — una foglia che scende, tocca l'acqua e ci resta sopra, coi suoi cerchi (ep02 p.7).
//
// Puro: `t` è il tempo dal momento in cui tocca, negativo mentre cade. Chi fa la regia
// lo ricava dall'istante e può legarci il riflesso che si rompe e si ricompone.

import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, TAU, clamp, curva, dado } from "../motore/numeri";

export interface DatiFoglia {
  /** dove tocca l'acqua */
  x: number;
  y: number;
  /** secondi dal tocco; prima è negativo */
  t: number;
  /** quanto è lunga (px del mondo) */
  lunga?: number;
  colore?: string;
  seme?: number;
}

function foglia(pn: Penna, { x, y, t, lunga = 110, colore = "#d79a3c", seme = 3 }: DatiFoglia): void {
  const { c } = pn;
  const r = dado(seme);
  const giro = r() * TAU;
  // i cerchi: tre, uno dentro l'altro, che si allargano e si spengono
  if (t > 0)
    for (let i = 0; i < 3; i++) {
      const q = t - i * 0.45;
      if (q <= 0 || q > 4) continue;
      const R = 20 + 210 * (1 - Math.exp(-q * 0.7));
      c.save();
      c.globalAlpha = 0.8 * Math.pow(1 - q / 4, 1.3) * clamp(q * 6);
      c.strokeStyle = "#fff8e2";
      c.lineWidth = 7 - q * 1.1;
      c.beginPath();
      c.ellipse(x, y, R, R * 0.42, 0, 0, TAU);
      c.stroke();
      c.restore();
    }
  // scende dondolando, poi galleggia e gira appena
  const su = Math.max(0, -t);
  const onda = Math.sin(su * 2.6 + giro);
  const px = x + onda * 60 * clamp(su) + Math.max(0, t) * 5;
  const py = y - su * 210 - Math.abs(onda) * 18 * clamp(su) + (t > 0 ? Math.sin(t * 2.4) * 3 * Math.exp(-t * 0.5) : 0);
  const an = onda * 0.7 * clamp(su) + 0.3 + Math.max(0, t) * 0.05;
  const schiaccia = 0.72 + 0.2 * Math.abs(Math.cos(su * 2.6 + giro)) * clamp(su);
  const L = lunga / 2;
  const q = ([a, b]: readonly number[]): P => [px + Math.cos(an) * a - Math.sin(an) * b * schiaccia, py + Math.sin(an) * a + Math.cos(an) * b * schiaccia];
  const punti = [[-L, 0], [-L * 0.5, -L * 0.42], [L * 0.15, -L * 0.46], [L, 0], [L * 0.15, L * 0.46], [-L * 0.5, L * 0.42]].map(q);
  const w = pn.w * 0.7;
  tratto(c, [[-L * 1.4, 4], [-L * 0.95, 0]].map(q), w, "#5b3a24");
  pezzo(pn, new Forma().poli(curva(punti, 6, true)), { base: colore, w, ink: "#5b3a24", luce: [3, -5], deco: (k) => tratto(k, [[-L, 0], [L * 0.75, 0]].map(q), w * 0.6, "#8d5a2a") });
}

export const inserto: Inserto<DatiFoglia> = { id: "foglia", disegna: foglia };
