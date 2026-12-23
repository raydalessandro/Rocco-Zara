// Il cerchio di neve battuta, dall'alto: a sinistra si entra, a destra c'è il taglio tra le rocce
// (ep12 s05, s17). Le orme le mette l'inserto `orme`.

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { type P, clamp, curva, dado, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { tono } from "../soglia/comune/tavolozza";
import { aria } from "../soglia/comune/tempesta";
import { roccia } from "../valico/comune/roccia";
import { fiocchi, neve } from "../neve_antica/comune/neve";

const W = 4400;
const H = 2400;
export const CERCHIO = { x: 2050, y: 1200, R: 800 } as const;
/** Le due strade: chi arriva, e chi è passato (la seconda va nel taglio). */
export const ARRIVO: readonly P[] = [[-100, 1420], [420, 1330], [900, 1270], [1330, 1220], [1700, 1200]];
export const USCITA: readonly P[] = [[2420, 1200], [2820, 1190], [3250, 1160], [3760, 1190], [4500, 1170]];

export const luogo: Luogo = {
  id: "valico_alto",
  misura: { w: W, h: H, cx: 2150, cy: 1200, z0: 0.56, zMin: 0.46 },
  terra: () => CERCHIO.y,
  strati: [
    {
      id: "pianta",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const r = dado(7501);
        neve(c, l, { da: 0, a: W, alto: () => -30, fondo: H + 10, seme: 7503 });
        const { x, y, R } = CERCHIO;
        for (let i = 0; i < 5200; i++) {
          const g = r() * 6.283;
          const d = Math.sqrt(r()) * 0.97;
          // pestata in tondo, giro dopo giro
          pennellata(c, x + Math.cos(g) * d * R, y + Math.sin(g) * d * R, 60 + r() * 70, 14, g + Math.PI / 2, t(mix("#a7b6cb", "#dfe8f2", clamp(0.3 + 0.1 * Math.sin(d * 24 + Math.sin(g * 3) * 1.4) + r() * 0.5))), r, 0.42);
        }
        for (let i = 0; i < 1500; i++) {
          const g = r() * 6.283;
          const d = R * (0.98 + r() * 0.07);
          const luce = Math.cos(g + 0.8) + (r() - 0.5) * 1.4 > 0;
          pennellata(c, x + Math.cos(g) * d, y + Math.sin(g) * d, 80, 16, g + Math.PI / 2, t(luce ? "#ffffff" : "#aebed3"), r, 0.55);
        }
        // le due rocce, viste da sopra: larghe, col taglio in mezzo
        for (const [i, sagoma] of ([[[3010, -80], [2960, 420], [3080, 780], [3420, 960], [3900, 930], [4500, 980], [4500, -80]], [[3060, 2500], [2940, 1960], [3090, 1560], [3440, 1400], [3960, 1440], [4500, 1380], [4500, 2500]]] as P[][]).entries()) {
          c.fillStyle = "rgba(52,64,96,.26)";
          c.beginPath();
          curva([...sagoma], 4, true).forEach((q) => c.lineTo(q[0] - 50, q[1] + 46));
          c.fill();
          roccia(c, l, { sagoma, seme: 7505 + i * 2, neve: 2.4 });
        }
        return k;
      },
      vivo: (pn, f) => fiocchi(pn, f, { w: W, h: H, n: 60, seme: 7509, grandi: 6, forza: 0.4 }),
    },
  ],
  aria,
};
