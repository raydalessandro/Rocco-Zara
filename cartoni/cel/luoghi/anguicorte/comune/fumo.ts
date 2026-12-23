// Il fiato della crepa: un filo che sale e sparisce. Non è una luce, non brilla: è aria tiepida nel freddo.

import type { Fotogramma, Penna } from "../../../motore/contratti";
import { dado, mix, rgba } from "../../../motore/numeri";
import { TAVOLOZZE } from "../../soglia/comune/tavolozza";
import { tempoAria } from "../../soglia/comune/vento";

export function fumo({ c }: Penna, f: Fotogramma, o: { x: number; y: number; alto: number; largo: number; seme: number; forza?: number }): void {
  const t = tempoAria(f);
  const r = dado(o.seme);
  const col = mix("#ffffff", TAVOLOZZE[f.fondale].foschia.colore, 0.3);
  c.save();
  for (let i = 0; i < 16; i++) {
    const u = (t * 0.11 + i / 16 + r() * 0.03) % 1;
    const R = o.largo * (0.25 + u * 1.1);
    const x = o.x + Math.sin(u * 5 + t * 0.4 + r()) * o.largo * 0.7 * u + f.meteo.vento * f.meteo.verso * u * u * o.alto * 0.4;
    const y = o.y - u * o.alto;
    const g = c.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, rgba(col, 0.34 * (o.forza ?? 1) * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.8));
    g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g;
    c.fillRect(x - R, y - R, R * 2, R * 2);
  }
  c.restore();
}
