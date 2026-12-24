// Il mercato dell'Orlo, tra i banchi: castagne a sinistra, il banco grande, la piazza, le pelli (ep06).

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp } from "../../motore/numeri";
import { profilo } from "../../attrezzi/mondo/natura";
import { aria } from "../../attrezzi/mondo/tempesta";
import { massoTondo } from "../vespro/comune/sassi";
import { banco, cesta } from "../forterocca/comune/banchi";
import { muro } from "../forterocca/comune/pietra";
import { pianoDiRoccia } from "../orlo/comune/cresta";
import { fondoDelMare } from "../orlo/comune/mare";
import { ALTRI, CASTAGNE, GRANDE, H, PELLI, PIAZZA, TERRA, W } from "../orlo/comune/pianta";

export { CASTAGNE, GRANDE, PELLI, PIAZZA, TERRA };
const alto = profilo([[-40, 1110], [900, 1096], [1900, 1120], [3000, 1104], [3700, 1130], [4400, 1140], [5100, 1124], [5800, 1100], [W + 40, 1110]]);
/** Il muretto sul ciglio, che si abbassa e finisce ai lati della piazza: di là si vede il mare. */
const cima = (x: number): number => alto(x) - 78 * (x < 4300 ? clamp((PIAZZA.da - 60 - x) / 170) : clamp((x - PIAZZA.a - 80) / 170));

export const luogo: Luogo = {
  id: "orlo_mercato",
  misura: { w: W, h: H, cx: 3000, cy: 900, z0: 0.66, zMin: 0.61 },
  terra: () => TERRA,
  strati: [
    ...fondoDelMare({ w: W, h: H, or: 640, seme: 3, nubi: 4 }),
    {
      id: "banchi",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        for (const [da, a] of [[-20, PIAZZA.da - 60], [PIAZZA.a + 80, W + 20]]) muro(c, l, { da, a, alto: cima, fondo: 1160, corso: 34, seme: 3401 + da, vecchio: 1 });
        pianoDiRoccia(c, l, { da: 0, a: W, alto, fondo: H, seme: 3403, erba: 0.4, tinta: ["#968a78", "#e8dabc"] });
        for (const b of [...ALTRI, CASTAGNE, GRANDE, PELLI]) banco(c, l, b);
        const M = [undefined, ["#6b3a22", "#8b4c2a", "#a9653a"], ["#c0563a", "#d99a3c", "#8d9b48"]];
        for (const [x, y, w, m] of [[1370, 1222, 150, 1], [2360, 1230, 150, 2], [470, 1226, 130, 1], [5050, 1210, 140, 0]] as const) cesta(c, l, x, y, w, 3405 + x, M[m]);
        for (const [x, w, h] of [[3790, 130, 90], [4960, 170, 130]]) massoTondo(c, l, { x, y: 1180, w, h, seme: 3407 + x });
        return k;
      },
    },
  ],
  aria,
};
