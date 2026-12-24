// Forterocca vista dalla strada della valle: si apre tutta insieme, con le conche in mezzo (ep05).

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp } from "../../motore/numeri";
import { ciuffi } from "../../attrezzi/mondo/ciuffi";
import { nebbia } from "../../attrezzi/mondo/lago";
import { alPiede, stendiErba } from "../../attrezzi/mondo/natura";
import { colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { erbaTranne } from "../../attrezzi/mondo/suolo";
import { aria } from "../../attrezzi/mondo/tempesta";
import { type MassoTondo, massoTondo } from "../vespro/comune/sassi";
import { type Citta, citta, cittaViva } from "./comune/citta";
import { abetaia, fondoDeiMonti } from "./comune/monti";
import { muro } from "./comune/pietra";
import { VERDI_CONCA, sterrato } from "./comune/strada";

const W = 5200;
const H = 1800;
const TERRA = 1290;
/** La strada: un filo sotto il prato, larga abbastanza per Rocco. */
const alto = (x: number) => 1130 + 60 * clamp((1500 - x) / 1500) + Math.sin(x * 0.004) * 10;
const CITTA: Citta = {
  seme: 2101,
  fondo: 1200,
  gradoni: [
    { y: 390, da: 2330, a: 3010, vasca: 2690, mezza: 80, casa: 70 },
    { y: 510, da: 2080, a: 3260, vasca: 2610, mezza: 115, casa: 88 },
    { y: 655, da: 1840, a: 3480, vasca: 2730, mezza: 160, casa: 106 },
    { y: 825, da: 1580, a: 3780, vasca: 2620, mezza: 215, casa: 128 },
    { y: 1010, da: 1330, a: 4040, vasca: 2730, mezza: 290, casa: 152 },
  ],
  torri: [[2480, 0, 62, 210], [3120, 1, 70, 230], [2020, 2, 80, 270], [3640, 3, 96, 300], [1470, 4, 104, 320]],
};
const MASSI: MassoTondo[] = [
  { x: 760, y: 1216, w: 330, h: 210, seme: 2111 },
  { x: 4520, y: 1190, w: 420, h: 250, seme: 2113 },
  { x: 4150, y: 1196, w: 190, h: 90, seme: 2115 },
];
/** Dove l'erba non cresce. */
const nuda = (_x: number, y: number) => y > 1205 && y < 1480;
const prato = prateria(W, VERDI_CONCA, { da: 0, a: W, alto, fondo: 1790, fitto: 9, h: [20, 64], seme: 2121, libero: nuda, fiori: { quanti: 0.012, colori: ["#fff6e0"] } });

export const luogo: Luogo = {
  id: "forterocca",
  misura: { w: W, h: H, cx: 2600, cy: 900, z0: 0.66, zMin: 0.61 },
  terra: () => TERRA,
  suolo: erbaTranne(nuda),
  strati: [
    ...fondoDeiMonti({ w: W, h: H, or: 620, alti: 520, seme: 1, neve: 0.42 }),
    {
      id: "citta",
      p: 0.5,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        abetaia(c, l, { pts: [[0, 560], [500, 640], [1000, 820], [1500, 930], [1900, 1060], [2300, 1160], [2700, 1200]], base: 1290, seme: 2123, velo: 0.1, scala: 1.25 });
        abetaia(c, l, { pts: [[2700, 1200], [3200, 1170], [3600, 1030], [4000, 900], [4500, 700], [W, 520]], base: 1290, seme: 2125, velo: 0.1, scala: 1.25 });
        citta(c, l, CITTA);
        return k;
      },
      vivo(pn, f) {
        cittaViva(pn, f, CITTA);
        nebbia(pn, f, { da: 900, a: 4400, y: 1130, h: 170, seme: 2127 });
        nebbia(pn, f, { da: 1600, a: 3800, y: 760, h: 240, seme: 2129, forza: 0.5 });
      },
    },
    {
      id: "strada",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const colore = colorePrato(l, W, VERDI_CONCA);
        stendiErba(c, { w: W, h: H, alto, colore, seme: 2131 });
        // il muretto a secco, di là dalla strada
        muro(c, l, { da: 1080, a: 1830, alto: (x) => 1076 + Math.sin(x * 0.02) * 6 + 90 * clamp((x - 1640) / 190), fondo: 1172, corso: 34, seme: 2133, vecchio: 1 });
        sterrato(c, l, { da: 0, a: W, alto: 1205, fondo: 1480, seme: 2135 });
        for (const m of MASSI) {
          massoTondo(c, l, m);
          alPiede(c, { x: m.x, y: m.y + 8, w: m.w * 0.5, h: 10, seme: m.seme }, colore, 40);
        }
        return k;
      },
      vivo: prato.dietro,
    },
  ],
  vivo: prato.davanti,
  aria,
  primoPiano: ciuffi(["#4f5f39", "#7e7a3e", "#cdbf7c"], 41),
};
