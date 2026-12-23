// Pietre da costruzione posate a terra, una in più a ogni numero intero (ep07 s24: quelle del mulo).
// (x, y) è il centro del mucchio, a terra. Il pezzo dopo la virgola fa scendere la prossima al suo posto.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { clamp, dado } from "../motore/numeri";
import { CALCE, PIETRA, blocco } from "../luoghi/forterocca/comune/pietra";
import { figurina, ombretta } from "../luoghi/soglia/comune/figurina";

export interface DatiMucchio {
  x: number;
  y: number;
  /** 0…6 */
  quante: number;
  s?: number;
}
/** Dove sta ognuna: tre sotto, due sopra, una in cima. */
const POSTI = [[-196, 0, 0.02], [6, 6, -0.015], [204, -2, 0.03], [-94, -112, -0.03], [108, -110, 0.02], [4, -220, -0.05]] as const;

function mucchio({ c }: Penna, { x, y, quante, s = 1 }: DatiMucchio, f: Fotogramma): void {
  const una = (i: number, su: number) =>
    figurina(c, f.fondale, {
      id: `mucchio ${i}`, w: 230, h: 150, px: 115, py: 132,
      dipingi(k, l) {
        const r = dado(4310 + i);
        const [a, h] = [92 + r() * 12, 104 + r() * 10];
        k.fillStyle = "rgba(48,44,54,.75)";
        k.fillRect(115 - a - 3, 132 - h, a * 2 + 6, h + 3);
        blocco(k, l, [[115 - a, 132 - h], [115 + a, 134 - h], [115 + a - 3, 132], [115 - a + 2, 132]], r, { tinta: i % 2 ? CALCE : PIETRA });
      },
    }, x + POSTI[i][0] * s, y + (POSTI[i][1] - su) * s, s, POSTI[i][2]);
  const intere = Math.floor(clamp(quante, 0, 6));
  const resto = clamp(quante, 0, 6) - intere;
  for (let i = 0; i < Math.min(3, intere); i++) ombretta(c, x + POSTI[i][0] * s, y + (POSTI[i][1] + 4) * s, 150 * s, 20 * s, 0.55);
  for (let i = 0; i < intere; i++) una(i, 0);
  if (resto > 0.02) {
    const su = (1 - resto * resto) * 150;
    if (intere < 3) ombretta(c, x + POSTI[intere][0] * s, y + (POSTI[intere][1] + 4) * s, 150 * s, 20 * s, 0.5 * resto);
    c.save();
    c.globalAlpha *= clamp(resto * 5);
    una(intere, su);
    c.restore();
  }
}
export const inserto: Inserto<DatiMucchio> = { id: "mucchio", disegna: mucchio };
