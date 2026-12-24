// Il ciglio sopra la Via: due posti per sedersi di spalle, e davanti tutto il Mare di Dentro.
// All'alba il mare è fermo (ep06 s23-s25); di notte giù in fondo resta un filo di strada (ep08 s11).

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { type P, curva, dado, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { nebbia } from "../../attrezzi/mondo/lago";
import { profilo } from "../../attrezzi/mondo/natura";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { pianoDiRoccia } from "../orlo/comune/cresta";
import { fondoDelMare } from "../orlo/comune/mare";

const W = 4600;
const H = 1800;
const alto = profilo([[-40, 980], [500, 1060], [1100, 1150], [1800, 1206], [2500, 1200], [3100, 1150], [3700, 1050], [W + 40, 930]]);
/** I due posti, e quello in mezzo da cui spunta il ciuffo rosso. */
export const POSTI = { zara: 2060, mezzo: 2330, rocco: 2720, y: 1262 } as const;
/** La Via, giù: il giurato con la sacca la percorre da vicino a lontano (cosa a piano "lontano", p = P_VIA). */
export const VIA: readonly P[] = curva([[2960, 1190], [2700, 1130], [2400, 1100], [2440, 1050], [2760, 1020], [2700, 984], [2520, 962], [2560, 940]], 10);
export const P_VIA = 0.52;

export const luogo: Luogo = {
  id: "orlo_ciglio",
  misura: { w: W, h: H, cx: 2380, cy: 900, z0: 0.68, zMin: 0.61 },
  terra: (x) => alto(x) + 56,
  strati: [
    ...fondoDelMare({ w: W, h: H, or: 640, seme: 1, nubi: 2, fermo: 1 }),
    {
      id: "valle",
      p: P_VIA,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const T = TAVOLOZZE[l];
        const r = dado(3203);
        const q = profilo([[-40, 860], [900, 960], [1700, 930], [2500, 926], [3300, 960], [W + 40, 850]]);
        const g = c.createLinearGradient(0, 850, 0, 1300);
        g.addColorStop(0, mix(t("#7f9158"), T.foschia.colore, 0.3));
        g.addColorStop(1, t("#5a7044"));
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(0, H);
        for (let x = 0; x <= W; x += 20) c.lineTo(x, q(x));
        c.lineTo(W, H);
        c.fill();
        for (let i = 0; i < 5200; i++) {
          const x = r() * W;
          const y = q(x) + 4 + r() * 420;
          pennellata(c, x, y, 40 + r() * 60, 6 + (y - 900) * 0.02, (r() - 0.5) * 0.3, mix(t(mix("#5b7446", "#b7ad66", r())), T.foschia.colore, 0.16), r, 0.45);
        }
        for (let i = 1; i < VIA.length; i++) {
          const [p, z] = [VIA[i], VIA[i - 1]];
          const w = 5 + ((p[1] - 930) / 260) * 26;
          for (let j = 0; j < 3; j++) pennellata(c, (p[0] + z[0]) / 2, p[1] + (j - 1) * w * 0.3, 16 + w * 0.9, w * 0.5, Math.atan2(p[1] - z[1], p[0] - z[0]), mix(t(mix("#c8b48c", "#eadbb4", r())), T.foschia.colore, 0.15), r, 0.8);
        }
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 960, h: 140, seme: 3205, forza: 0.6 }),
    },
    {
      id: "ciglio",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        pianoDiRoccia(contesto(k), l, { da: 0, a: W, alto, fondo: H, seme: 3207, erba: 0.9 });
        return k;
      },
    },
  ],
  aria,
};
