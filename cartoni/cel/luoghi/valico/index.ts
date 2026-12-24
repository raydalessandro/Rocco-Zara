// Il valico del Ducato: due rocce e un taglio, e davanti un cerchio di neve battuta (ep12 s01-s16).
// `meteo.piena` 0→1: nel cerchio restano i solchi della frenata.

import type { Fotogramma, Luogo, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { type P, clamp, dado, lerp, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { nebbia } from "../../attrezzi/mondo/lago";
import { profilo } from "../../attrezzi/mondo/natura";
import { NEVE, NEVE_BATTUTA } from "../../attrezzi/mondo/suolo";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { tempoAria } from "../../attrezzi/mondo/vento";
import { fondoDeiMonti, montagna } from "../forterocca/comune/monti";
import { roccia } from "./comune/roccia";
import { fiocchi, neve } from "../neve_antica/comune/neve";

const W = 7000;
const H = 1900;
const salita = profilo([[-40, 1560], [900, 1540], [1800, 1440], [2600, 1350], [3300, 1330], [W + 40, 1330]]);
/** Il masso dietro cui stanno accucciati: loro davanti, a TERRA. */
export const RIPARO = { x: 720, y: 1545 } as const;
/** Il cerchio: Rocco di qua, il Mastino di là. */
export const CERCHIO = { x: 4000, y: 1370, a: 1060, b: 120, rocco: 3350, mastino: 4680 } as const;
/** Il taglio tra le rocce: dove si passa. */
export const TAGLIO = { x: 5600, w: 760, y: 1290 } as const;

/** Le due rocce, e il masso del riparo. */
const ROCCE: readonly (readonly P[])[] = [
  [[4130, 1330], [4230, 980], [4390, 760], [4450, 470], [4640, 250], [4900, 210], [5060, 360], [5110, 640], [5190, 900], [5220, 1330]],
  [[5980, 1330], [6010, 960], [6090, 700], [6100, 380], [6290, 150], [6620, 90], [6900, 180], [7100, 260], [7100, 1330]],
];
const MASSO: readonly P[] = [[960, 1500], [1000, 1210], [1130, 930], [1370, 760], [1640, 790], [1860, 960], [1990, 1220], [2060, 1500]];
export const luogo: Luogo = {
  id: "valico",
  misura: { w: W, h: H, cx: 4300, cy: 960, z0: 0.64, zMin: 0.61 },
  terra: salita,
  suolo: (x, y) => (Math.hypot((x - CERCHIO.x) / CERCHIO.a, (y - CERCHIO.y) / CERCHIO.b) < 1 ? NEVE_BATTUTA : NEVE),
  strati: [
    ...fondoDeiMonti({ w: W, h: H, or: 780, alti: 460, seme: 41, neve: 1.3, gelo: 1, nubi: 5 }),
    {
      id: "giogo",
      p: 0.55,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        montagna(c, l, { pts: [[-40, 1040], [900, 960], [1900, 700], [2700, 520], [3300, 640], [3900, 600], [4600, 420], [5400, 520], [6200, 360], [W + 40, 440]], base: 1400, seme: 7407, velo: 0.24, neve: 1.2, scala: 1.8 });
        neve(c, l, { da: 0, a: W, alto: (x) => 1130 + Math.sin(x * 0.0018) * 24, fondo: 1600, seme: 7409 });
        return k;
      },
      vivo(pn, f) {
        nebbia(pn, f, { da: -200, a: W + 200, y: 1110, h: 170, seme: 7411, forza: 0.8 });
      },
    },
    {
      id: "valico",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        ROCCE.forEach((sagoma, i) => roccia(c, l, { sagoma, seme: 7401 + i * 2 }));
        neve(c, l, { da: 0, a: W, alto: (x) => salita(x) - 100 + Math.sin(x * 0.003) * 12, fondo: H, seme: 7413 });
        // il cerchio: neve pestata, dura, un poco più grigia, con l'orlo rialzato
        const r = dado(7415);
        const { x, y, a, b } = CERCHIO;
        for (let i = 0; i < 3400; i++) {
          const g = r() * 6.283;
          const d = Math.sqrt(r()) * 0.98;
          pennellata(c, x + Math.cos(g) * d * a, y + Math.sin(g) * d * b, 60 + r() * 60, 10, (r() - 0.5) * 0.25, t(mix("#a9b7ca", "#dde6f0", clamp(0.25 + r() * 0.7))), r, 0.45);
        }
        for (let i = 0; i < 900; i++) {
          const g = r() * 6.283;
          const d = 0.99 + r() * 0.06;
          pennellata(c, x + Math.cos(g) * d * a, y + Math.sin(g) * d * b, 70, 11, Math.atan2(Math.cos(g) * b, -Math.sin(g) * a), t(r() < 0.6 ? "#ffffff" : "#b4c3d6"), r, 0.6);
        }
        // la pista che passa nel taglio
        for (let i = 0; i < 700; i++) {
          const u = r();
          pennellata(c, lerp(4950, TAGLIO.x, u) + (r() - 0.5) * lerp(400, 260, u), lerp(1340, 1222, u) + (r() - 0.5) * 50, 70, 9, 0, t(mix("#a9b7ca", "#dde6f0", r())), r, 0.4);
        }
        roccia(c, l, { sagoma: MASSO, seme: 7417 });
        for (let i = 0; i < 260; i++) pennellata(c, 1510 + (r() * 2 - 1) * 590, 1490 + r() * 26, 80, 16, 0, t(mix("#c9d6e5", "#ffffff", r())), r, 0.7);
        return k;
      },
      vivo({ c }: Penna, f: Fotogramma) {
        const k = clamp(f.meteo.piena ?? 0);
        if (k > 0) {
          const t = tono(f.fondale);
          c.save();
          c.globalAlpha = k;
          for (const dy of [-26, 6, 34, 62]) for (const [g, col] of [[6, "#ffffff"], [0, "#8c9cb4"]] as const) {
            c.strokeStyle = t(col);
            c.lineWidth = 12;
            c.lineCap = "round";
            c.beginPath();
            c.moveTo(3780 + dy, CERCHIO.y - 20 + dy + g);
            c.quadraticCurveTo(4040, CERCHIO.y - 14 + dy + g, 4300 + dy * 1.4, CERCHIO.y - 26 + dy + g);
            c.stroke();
          }
          c.restore();
        }
        // la neve che il vento porta via dal taglio, rasoterra
        const T = tempoAria(f);
        const r = dado(7419);
        c.save();
        c.fillStyle = "#ffffff";
        for (let i = 0; i < 90; i++) {
          const v = 260 + r() * 260;
          const x = W - ((r() * W + T * v * (0.3 + f.meteo.vento)) % W);
          const y = salita(x) - 60 + r() * 260 + Math.sin(T * 1.3 + i) * 8;
          c.globalAlpha = 0.1 + r() * 0.24;
          c.beginPath();
          c.ellipse(x, y, 40 + r() * 60, 2.4 + r() * 2, 0, 0, 7);
          c.fill();
        }
        c.restore();
      },
    },
  ],
  vivo: (pn, f) => fiocchi(pn, f, { w: W, h: H, n: 70, seme: 7421, grandi: 6, forza: 0.5 }),
};
