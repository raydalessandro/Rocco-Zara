// Le vie della città, dal basso all'alto: soglia dopo soglia, sempre più belle, fino alla lastra
// del palazzo, lucida e vuota (ep10 s03, s07, s09, s12, s13, s18).

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp } from "../../motore/numeri";
import { nebbia } from "../../attrezzi/mondo/lago";
import { profilo } from "../../attrezzi/mondo/natura";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { INVERNO, distesa } from "../aperto/comune/distesa";
import { NOBILE, type Segno, gelata, muraglia, palazzo, profiloDiCitta, selciato, soglia } from "../anguicorte/comune/citta";

const W = 8200;
const H = 1900;
const cammino = profilo([[-40, 1470], [1500, 1470], [2600, 1400], [3700, 1390], [4800, 1310], [5700, 1300], [6500, 1210], [W + 40, 1200]]);
const filo = (x: number) => cammino(x) - 150;
const SEGNI: readonly (Segno | undefined)[] = [undefined, "nuvola", "spirale", "onda", "spirale", undefined, "spirale"];
/** Le soglie, dalla più umile alla più bella: x, rango, e il segno murato capovolto. */
export const SOGLIE = [500, 1320, 2180, 3120, 4120, 5120, 6060].map((x, i) => ({ x, y: filo(x), rango: i / 7, che: SEGNI[i] }));
/** Il palazzo: la lastra davanti alla porta. Da vicino è `anguicorte_lastra`. */
export const PALAZZO = { x: 7360, y: filo(7360), w: 1180, h: 84 } as const;

export const luogo: Luogo = {
  id: "anguicorte_vie",
  misura: { w: W, h: H, cx: 1300, cy: 1000, z0: 0.66, zMin: 0.61 },
  terra: cammino,
  strati: [
    ...distesa({ w: W, h: H, or: 1000, seme: 19, nubi: 6, verdi: INVERNO }),
    {
      id: "sopra",
      p: 0.5,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        profiloDiCitta(c, l, { x: 4200, y: 1060, w: 8000, h: 960, seme: 6501, velo: 0.3 });
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 900, h: 260, seme: 6503, forza: 0.7 }),
    },
    {
      id: "vie",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        SOGLIE.forEach((s, i) => palazzo(c, l, { x: s.x, y: s.y + 14, w: 700 + i * 34, h: 640 + i * 66 + (i % 2) * 60, seme: 6505 + i * 11, piani: 3 + (i > 3 ? 1 : 0), rango: s.rango, porta: 230 + i * 26, che: s.che }));
        // il palazzo: colonne, e una porta che non serve a nessuno
        const { x, y, w, h } = PALAZZO;
        muraglia(c, l, { da: x - 820, a: x + 860, alto: () => 40, fondo: y + 20, corso: 74, seme: 6507, tinta: [...NOBILE] });
        c.fillStyle = t("#34343f");
        c.fillRect(x - 300, y - 700, 600, 720);
        for (const d of [-2.4, -1.5, 1.5, 2.4]) {
          const cx = x + d * 260;
          muraglia(c, l, { da: cx - 58, a: cx + 58, alto: () => 210, fondo: y + 10, corso: 128, seme: 6509 + d * 10, tinta: ["#8a8a90", "#cbc9c6", "#fbf6e8"] });
          c.fillStyle = "rgba(40,40,58,.3)";
          c.fillRect(cx + 58, 210, 34, y - 200);
          c.fillStyle = t("#f3eee0");
          c.fillRect(cx - 78, 190, 156, 34);
          c.fillRect(cx - 74, y - 24, 148, 34);
        }
        c.fillStyle = t("#e9e5d9");
        c.fillRect(x - 860, 120, 1760, 74);
        c.fillStyle = t("#fffaf0");
        c.fillRect(x - 860, 120, 1760, 12);
        selciato(c, l, { da: -20, a: W + 20, alto: (q) => filo(q) + 20, fondo: H + 200, seme: 6511, prima: 26, ultima: 96, gelo: gelata(l), liscio: (q) => clamp((q - 5600) / 2000) * 0.7 });
        // le soglie escono sul selciato: si ridisegnano sopra
        SOGLIE.forEach((s, i) => soglia(c, l, { x: s.x, y: s.y, w: (230 + i * 26) * 1.36, h: 40 + s.rango * 26, rango: s.rango, seme: 6510 + i * 11, che: s.che }));
        soglia(c, l, { x, y: y - 10, w, h, rango: 1, seme: 6513 });
        const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
        g.addColorStop(0.2, "rgba(255,255,255,0)");
        g.addColorStop(0.45, "rgba(255,255,255,.6)");
        g.addColorStop(0.6, "rgba(255,255,255,0)");
        c.fillStyle = g;
        c.fillRect(x - w / 2, y - 8, w, h * 0.58);
        return k;
      },
    },
  ],
  aria,
};
