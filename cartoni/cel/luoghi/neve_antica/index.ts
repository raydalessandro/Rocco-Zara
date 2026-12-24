// Il luogo vecchio nella neve: in mezzo una pietra dove la neve non si posa. Nessuno lo spiega (ep07 s23).

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { dado, lerp, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { nebbia } from "../../attrezzi/mondo/lago";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { massoTondo } from "../vespro/comune/sassi";
import { fondoDeiMonti, abetaia } from "../forterocca/comune/monti";
import { fiocchi, neve } from "./comune/neve";

const W = 4600;
const H = 1800;
export const TERRA = 1300;
/** La pietra sgombra: Toraki ci lavora accanto, al suo nodo. */
export const PIETRA_NUDA = { x: 2560, y: 1240, w: 560, h: 190 } as const;

export const luogo: Luogo = {
  id: "neve_antica",
  misura: { w: W, h: H, cx: 2300, cy: 900, z0: 0.68, zMin: 0.61 },
  terra: () => TERRA,
  suolo: { tipo: "neve" },
  strati: [
    ...fondoDeiMonti({ w: W, h: H, or: 700, alti: 420, seme: 27, neve: 1.2, gelo: 1, nubi: 3 }),
    {
      id: "bosco",
      p: 0.5,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        abetaia(c, l, { pts: [[-40, 700], [700, 800], [1500, 930], [2300, 960], [3100, 910], [3900, 800], [W + 40, 690]], base: 1080, seme: 4401, velo: 0.2, scala: 2.1, fitto: 0.8, gelo: 1 });
        neve(c, l, { da: 0, a: W, alto: (x) => 1040 + Math.sin(x * 0.002) * 20, fondo: 1500, seme: 4403 });
        return k;
      },
      vivo(pn, f) {
        nebbia(pn, f, { da: -200, a: W + 200, y: 1040, h: 160, seme: 4405, forza: 0.8 });
        fiocchi(pn, f, { w: W, h: 1500, n: 240, seme: 4407, grandi: 4.4, forza: 0.6 });
      },
    },
    {
      id: "radura",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        neve(c, l, { da: 0, a: W, alto: (x) => 1150 + Math.sin(x * 0.0024) * 22, fondo: H, seme: 4409 });
        for (const [x, w, h] of [[1200, 230, 130], [3700, 280, 170], [3990, 130, 70]]) {
          massoTondo(c, l, { x, y: 1236, w, h, seme: x });
          // queste la neve ce l'hanno
          const r = dado(x);
          for (let i = 0; i < 90; i++) {
            const u = r() * 2 - 1;
            pennellata(c, x + u * w * 0.86, 1236 - h * (0.98 - 0.42 * u * u) + r() * h * 0.22, 60, 16, u * 0.5, t(mix("#d5e0ec", "#ffffff", r())), r, 0.8);
          }
        }
        const q = PIETRA_NUDA;
        const r = dado(4411);
        // attorno, la terra scoperta: un anello di erba vecchia e umida
        for (let i = 0; i < 700; i++) {
          const a = r() * Math.PI * 2;
          const d = Math.sqrt(r());
          pennellata(c, q.x + Math.cos(a) * d * (q.w + 130), q.y + 16 + Math.sin(a) * d * 74, 60 + r() * 40, 9, (r() - 0.5) * 0.4, t(mix(mix("#5d5a44", "#8f8a5e", r()), "#dbe5ef", Math.max(0, lerp(-1.6, 1, d)))), r, 0.6);
        }
        massoTondo(c, l, { x: q.x, y: q.y, w: q.w, h: q.h, seme: 4413 });
        return k;
      },
      vivo: (pn, f) => fiocchi(pn, f, { w: W, h: H, n: 150, seme: 4415, grandi: 7 }),
    },
  ],
  aria,
};
