// Il Gran Guado dall'alto: le Vie si stringono in una sola, e ci scorre la colonna del tributo.
// In coda, piccola, la carovana (ep09 s10).

import type { Fotogramma, Luogo, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { type P, clamp, dado, lerp, mix } from "../../motore/numeri";
import { foschia } from "../../attrezzi/mondo/natura";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { tempoAria } from "../../attrezzi/mondo/vento";
import { stendiAcqua } from "../vespro/comune/acqua";
import { PRIMAVERA, distesa, riga, verde } from "../aperto/comune/distesa";

const W = 4200;
const H = 1800;
const OR = 210;
/** Dove le Vie si toccano, e il guado. */
export const NODO: P = [2100, 960];
const GUADO: P = [2060, 1290];
const RAMI: readonly P[] = [[300, 330], [1150, 290], [1880, 270], [2700, 280], [3900, 340]];
/** Le file: da lontano al nodo, poi tutte insieme oltre l'acqua. */
const FILE = RAMI.map((p): P[] => [p, NODO, GUADO, [1960, 1840]]);

export const luogo: Luogo = {
  id: "gran_guado_alto",
  misura: { w: W, h: H, cx: 2100, cy: 900, z0: 0.62, zMin: 0.6 },
  terra: () => 1290,
  strati: [
    ...distesa({ w: W, h: H, or: OR, seme: 9, nubi: 4 }),
    {
      id: "terra",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        verde(c, l, PRIMAVERA, { da: 0, a: W, alto: () => OR + 40, fondo: H, seme: 5501, velo: 0.34, scala: 1.5 });
        for (const [y0, y1] of [[420, 400], [640, 700]]) riga(c, l, [-20, y0, 5, W + 20, y1, 6], 0.16, y0);
        c.save();
        const f = new Path2D("M-20 1190 C700 1130 1400 1250 2060 1220 S3400 1120 4220 1210 L4220 1330 C3500 1270 2800 1390 2060 1360 S700 1290 -20 1350Z");
        c.lineWidth = 26;
        c.strokeStyle = tono(l)("#cdb98c");
        c.stroke(f);
        c.clip(f);
        stendiAcqua(c, l, { da: 0, a: W, or: 1000, fondo: 1420, seme: 5503 });
        c.restore();
        RAMI.forEach((p, i) => riga(c, l, [p[0], p[1], 5, NODO[0], NODO[1], 30], 0.06, 5505 + i));
        riga(c, l, [NODO[0], NODO[1], 40, GUADO[0], 1216, 48], 0, 5511);
        riga(c, l, [GUADO[0] - 12, 1366, 56, 1940, H + 30, 78], 0, 5513);
        foschia(c, l, W, OR + 40, 80, 260);
        return k;
      },
      vivo(pn: Penna, f: Fotogramma) {
        const { c } = pn;
        const t = tempoAria(f);
        const r = dado(5515);
        const T = tono(f.fondale);
        const tutti = [];
        for (let i = 0; i < 330; i++) {
          const F = FILE[i % FILE.length];
          const s = ((r() + t * 0.0065) % 1) * 3;
          const j = Math.min(2, Math.floor(s));
          const u = s - j;
          const lato = r() * 2 - 1;
          const y = lerp(F[j][1], F[j + 1][1], u);
          const g = clamp((y - 250) / 1100);
          tutti.push({ x: lerp(F[j][0], F[j + 1][0], u) + lato * lerp(3, 40, g), y, R: lerp(3, 17, g), col: T(mix("#5b4a45", "#a08a72", r())), fase: r() * 7 });
        }
        tutti.sort((a, b) => a.y - b.y);
        for (const q of tutti) {
          c.fillStyle = "rgba(48,42,44,.3)";
          c.beginPath();
          c.ellipse(q.x - q.R * 0.5, q.y + q.R * 0.6, q.R * 0.9, q.R * 0.5, 0, 0, 7);
          c.fill();
          c.fillStyle = q.col;
          c.beginPath();
          c.ellipse(q.x, q.y + Math.sin(t * 3 + q.fase) * q.R * 0.06, q.R * 0.56, q.R, 0.06, 0, 7);
          c.ellipse(q.x, q.y + q.R * 1.05, q.R * 0.34, q.R * 0.42, 0, 0, 7);
          c.fill();
        }
      },
    },
  ],
  aria,
};
