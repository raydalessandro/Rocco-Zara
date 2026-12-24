// Il ciglio: il bosco si apre, e il Lago del Vespro è tutto lì sotto, coi villaggi lungo le rive.

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { type P, clamp, dado, lerp, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { ciuffi } from "../../attrezzi/mondo/ciuffi";
import { nebbia } from "../../attrezzi/mondo/lago";
import { type Masso, alPiede, masso, profilo, stendiErba } from "../../attrezzi/mondo/natura";
import { colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { ERBA } from "../../attrezzi/mondo/suolo";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { conRiflesso } from "./comune/acqua";
import { VERDI_VESPRO, fondoDelLago } from "./comune/base";
import { OLIVA, ORO, RUGGINE, alberoDAutunno, colle } from "./comune/colli";
import { palafitta, passerella } from "./comune/legni";

const W = 4400;
const H = 1800;
const OR = 640;
const TERRA = 1240;
/** il ciglio: da qui in giù, a sinistra, si vede il lago */
const alto = (x: number) => 1176 + 60 * clamp((900 - x) / 900) + Math.sin(x * 0.004) * 9 + Math.sin(x * 0.011) * 4;

const prato = prateria(W, VERDI_VESPRO, { da: 0, a: W, alto, fondo: 1780, fitto: 12, h: [28, 92], seme: 401, fiori: { quanti: 0.02, colori: ["#fff6e0", "#d9a6c8"] } });
const SASSI: Masso[] = [
  { x: 1130, y: 1236, w: 130, h: 84, seme: 41 },
  { x: 1290, y: 1262, w: 60, h: 36, seme: 42 },
  { x: 3560, y: 1230, w: 170, h: 120, seme: 47 },
];
/** la riva dei villaggi, laggiù */
const RIVA: P[] = [[-60, 1030], [500, 1012], [1000, 1040], [1500, 1024], [2050, 1060], [2700, 1046], [3300, 1070], [W + 60, 1040]];

export const luogo: Luogo = {
  id: "vespro",
  misura: { w: W, h: H, cx: 2100, cy: 900, z0: 0.66, zMin: 0.61 },
  terra: () => TERRA,
  suolo: ERBA,
  strati: [
    ...fondoDelLago({ w: W, h: H, or: OR }),
    {
      id: "villaggi",
      p: 0.45,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const r = dado(409);
        const y = profilo(RIVA);
        // le case in fila sull'acqua, piccole, unite dalle passerelle
        conRiflesso(c, { w: W, h: H, y: 1000, giu: 90, forza: 0.6, schiaccia: 0.9 }, (d) => {
          const case_ = [[560, 118], [760, 96], [1010, 132], [1215, 104], [1480, 122], [2130, 112], [2330, 134], [2560, 100], [2990, 120]];
          for (let i = 0; i < case_.length - 1; i++) if (case_[i + 1][0] - case_[i][0] < 320) passerella(d, l, { da: case_[i][0] + 40, a: case_[i + 1][0] - 40, y: 978, acqua: 1002, seme: 411 + i, s: 0.17, parapetto: true });
          for (const [x, w] of case_) palafitta(d, l, { x, acqua: 1002, w, seme: x });
        });
        colle(c, l, { pts: RIVA.map(([x, q]) => [x, q - 4]), base: 1330, scala: 1.15, velo: 0.16, seme: 419, caldo: 0.16 });
        // la striscia chiara della ghiaia
        for (let i = 0; i < 900; i++) {
          const x = r() * W;
          pennellata(c, x, y(x) + r() * 12, 40 + r() * 40, 5, 0, tono(l)(mix("#c9b88f", "#8e8468", r())), r, 0.6);
        }
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 1000, h: 130, seme: 421, forza: 0.8 }),
    },
    {
      id: "ciglio",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const colore = colorePrato(l, W, VERDI_VESPRO);
        // il bosco da cui si esce, a destra; a sinistra un albero solo, che chiude il quadro
        const r = dado(431);
        for (let i = 0; i < 9; i++) alberoDAutunno(c, l, lerp(3180, 4400, (i + 0.5) / 9) + (r() - 0.5) * 60, alto(3600) + 20, 900 + r() * 330, 433 + i, [OLIVA, ORO, RUGGINE, ORO, OLIVA][i % 5]);
        alberoDAutunno(c, l, 330, alto(330) + 26, 1060, 449, ORO);
        stendiErba(c, { w: W, h: H, alto, colore, seme: 457 });
        // foglie cadute sotto gli alberi
        for (let i = 0; i < 1500; i++) {
          const x = r() < 0.75 ? lerp(2750, W, Math.pow(r(), 0.6)) : r() * 900;
          const y = alto(x) + 14 + Math.pow(r(), 1.2) * 520;
          pennellata(c, x, y, 13 + (y - 1180) * 0.02, 7, r() * 3, tono(l)(mix("#c98a34", r() < 0.5 ? "#a5522c" : "#efc561", r())), r, 0.9);
        }
        for (const m of SASSI) {
          masso(c, l, m);
          alPiede(c, m, colore, 40);
        }
        return k;
      },
      vivo: prato.dietro,
    },
  ],
  vivo: prato.davanti,
  aria,
  primoPiano: ciuffi(["#6b6a3a", "#a8823c", "#ecca80"], 21),
};
