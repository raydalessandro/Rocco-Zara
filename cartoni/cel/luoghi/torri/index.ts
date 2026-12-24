// Le torri delle vedette, in fila sulle creste: la voce passa dall'una all'altra, e una luce si
// accende dopo l'altra (ep07 s19). Le luci le accende la regia con la cosa `lumi`, su questo elenco.

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { nebbia } from "../../attrezzi/mondo/lago";
import { profilo } from "../../attrezzi/mondo/natura";
import { NEVE } from "../../attrezzi/mondo/suolo";
import { aria } from "../../attrezzi/mondo/tempesta";
import { fondoDeiMonti, montagna } from "../forterocca/comune/monti";
import { torre } from "../forterocca/comune/pietra";
import { neve } from "../neve_antica/comune/neve";

const W = 5200;
const H = 1800;
export const TERRA = 1420;
/** Il primo piano, dove Zara corre sul bianco; le torri stanno su due strati, a P_VICINE e P_LONTANE. */
export const P_VICINE = 0.7;
export const P_LONTANE = 0.42;
const vicine = profilo([[-40, 1180], [700, 1040], [1300, 1010], [2100, 1090], [2900, 1000], [3700, 940], [4500, 980], [W + 40, 900]]);
const lontane = profilo([[-40, 860], [800, 760], [1500, 800], [2200, 690], [2900, 740], [3600, 610], [4300, 660], [W + 40, 540]]);
const T = (x: number, w: number, h: number, q: (x: number) => number) => ({ x, y: q(x) + 10, w, h, lume: { x: x - w * 0.22, y: q(x) + 10 - h + w * 0.82, h: w * 0.34 } });
/** Dalla più vicina alla più lontana: `lume` è il punto della cella dove si accende. */
export const TORRI = {
  vicine: [T(1260, 210, 560, vicine), T(3000, 180, 470, vicine)],
  lontane: [T(1560, 100, 240, lontane), T(2230, 86, 210, lontane), T(2860, 72, 180, lontane), T(3580, 60, 150, lontane)],
} as const;

export const luogo: Luogo = {
  id: "torri",
  misura: { w: W, h: H, cx: 2500, cy: 900, z0: 0.64, zMin: 0.61 },
  terra: () => TERRA,
  suolo: NEVE,
  strati: [
    ...fondoDeiMonti({ w: W, h: H, or: 760, alti: 560, seme: 25, neve: 1, gelo: 1, nudo: true, luna: { x: W * 0.35, y: 220, r: 46 } }),
    {
      id: "lontane",
      p: P_LONTANE,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        for (const q of TORRI.lontane) torre(c, l, { ...q, seme: q.x, gelo: 1 });
        montagna(c, l, { pts: Array.from({ length: 27 }, (_, i) => [-40 + i * 204, lontane(-40 + i * 204)]), base: 1200, seme: 4301, velo: 0.16, neve: 1.3, scala: 0.9 });
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 980, h: 200, seme: 4303, forza: 0.8 }),
    },
    {
      id: "vicine",
      p: P_VICINE,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        for (const q of TORRI.vicine) torre(c, l, { ...q, seme: q.x, campana: true, gelo: 1 });
        neve(c, l, { da: 0, a: W, alto: vicine, fondo: 1700, seme: 4305 });
        return k;
      },
    },
    {
      id: "bianco",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        neve(contesto(k), l, { da: 0, a: W, alto: (x) => 1300 + Math.sin(x * 0.0022) * 40 + Math.sin(x * 0.007) * 8, fondo: H, seme: 4307 });
        return k;
      },
    },
  ],
  aria,
};
