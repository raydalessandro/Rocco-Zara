// La crepa da vicino: larga quanto la punta di un corno, e della stessa forma (ep10 s02, s15).

import type { Fotogramma, Luogo, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { type P, curva, dado, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { crepa, gelata, muraglia, selciato } from "../anguicorte/comune/citta";
import { fumo } from "../../attrezzi/mondo/fumo";

const W = 4000;
const H = 1800;
export const TERRA = 1290;
/** Dove si accosta la punta del corno. */
export const BOCCA = { x: 1980, y: 1330 } as const;
/** La forma del corno di Rocco, coricata: larga alla base, storta, e poi la punta. */
const CORNO: readonly P[] = [[236, 34], [226, -20], [190, -48], [110, -56], [10, -52], [-90, -58], [-190, -84], [-262, -124], [-222, -66], [-140, -12], [-40, 26], [80, 44], [180, 48]];

export const luogo: Luogo = {
  id: "anguicorte_crepa",
  misura: { w: W, h: H, cx: 2000, cy: 1020, z0: 0.85, zMin: 0.61 },
  terra: () => TERRA,
  strati: [
    {
      id: "selciato",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const r = dado(6301);
        const g = gelata(l);
        muraglia(c, l, { da: -20, a: W + 20, alto: () => -20, fondo: 760, corso: 118, seme: 6303 });
        c.fillStyle = "rgba(44,44,62,.24)";
        c.fillRect(0, 0, W, 770);
        selciato(c, l, { da: -20, a: W + 20, alto: () => 750, fondo: H, seme: 6305, prima: 54, ultima: 190, gelo: g });
        const { x, y } = BOCCA;
        // le crepe sottili che ne partono
        crepa(c, l, [[x + 190, y + 4], [x + 360, y - 34], [x + 520, y + 6], [x + 760, y - 40], [x + 980, y - 6]], 17);
        crepa(c, l, [[x - 240, y - 104], [x - 380, y - 60], [x - 520, y + 30], [x - 760, y + 76]], 15);
        crepa(c, l, [[x + 60, y - 50], [x + 90, y - 130], [x + 40, y - 210], [x + 80, y - 300]], 10);
        // l'orlo asciutto: qui la brina non tiene
        for (let i = 0; i < 420; i++) {
          const a = r() * 6.28;
          const d = Math.sqrt(r());
          pennellata(c, x + Math.cos(a) * d * 420, y + Math.sin(a) * d * 130, 70, 13, 0, t(mix("#8f8a84", "#c9bda6", r())), r, 0.55 * (1 - d * 0.8));
        }
        const f = (k2: number, dy: number) => {
          const p = new Path2D();
          curva([...CORNO], 5, true).forEach((q, i) => (i ? p.lineTo(x + q[0] * k2, y + dy + q[1] * k2) : p.moveTo(x + q[0] * k2, y + dy + q[1] * k2)));
          p.closePath();
          return p;
        };
        c.fillStyle = t("#f4efe2");
        c.fill(f(1.04, 9));
        c.fillStyle = t("#54505a");
        c.fill(f(1.03, -3));
        c.fillStyle = t("#231f28");
        c.fill(f(0.95, 5));
        return k;
      },
    },
  ],
  vivo(pn: Penna, f: Fotogramma) {
    fumo(pn, f, { x: BOCCA.x, y: BOCCA.y - 10, alto: 760, largo: 90, seme: 6307, forza: 1 });
  },
  aria,
};
