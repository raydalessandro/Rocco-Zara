// Una trave corta del molo, che vola (ep05 s09). (x, y) è il suo mezzo.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { dado } from "../motore/numeri";
import { trave } from "../luoghi/vespro/comune/legni";
import { figurina } from "../luoghi/soglia/comune/figurina";
import { tono } from "../luoghi/soglia/comune/tavolozza";

export interface DatiTravetto {
  x: number;
  y: number;
  lunga?: number;
  gira?: number;
  seme?: number;
}
function travetto({ c }: Penna, { x, y, lunga = 340, gira = 0, seme = 1 }: DatiTravetto, f: Fotogramma): void {
  const L = Math.round(lunga);
  figurina(c, f.fondale, {
    id: `travetto ${L} ${seme}`, w: L + 40, h: 80, px: L / 2 + 20, py: 40,
    dipingi(k, l) {
      const t = tono(l);
      k.fillStyle = t("#33291f");
      k.fillRect(17, 19, L + 6, 42);
      k.save();
      k.beginPath();
      k.rect(20, 21, L, 38);
      k.clip();
      trave(k, l, [10, 40], [L + 30, 40], 38, 0.6, dado(seme + 90));
      k.restore();
      // la testa segata, più chiara
      k.fillStyle = t("#d6bd96");
      k.fillRect(L + 4, 22, 15, 36);
    },
  }, x, y, 1, gira);
}
export const inserto: Inserto<DatiTravetto> = { id: "travetto", disegna: travetto };
