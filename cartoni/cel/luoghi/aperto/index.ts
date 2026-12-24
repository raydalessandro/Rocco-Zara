// La soglia dei monti: dal nero delle rocce si apre tutto l'Aperto, e in mezzo le Vie (ep09 s01).

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { nebbia } from "../../attrezzi/mondo/lago";
import { profilo } from "../../attrezzi/mondo/natura";
import { prateria } from "../../attrezzi/mondo/prateria";
import { erbaTranne } from "../../attrezzi/mondo/suolo";
import { aria } from "../../attrezzi/mondo/tempesta";
import { massoTondo } from "../vespro/comune/sassi";
import { montagna } from "../forterocca/comune/monti";
import { VERDI_CONCA } from "../forterocca/comune/strada";
import { pianoDiRoccia } from "../orlo/comune/cresta";
import { type Riga, PRIMAVERA, distesa, verde } from "./comune/distesa";

const W = 5200;
const H = 1800;
export const TERRA = 1330;
const VIE: readonly Riga[] = [[-100, 34, 1.6, W + 100, 26, 1.6], [-100, 120, 4, W + 100, 96, 4], [-100, 300, 9, W + 100, 250, 9], [2550, 0, 0.5, 2500, 640, 24], [2550, 0, 0.5, 700, 640, 20], [2550, 0, 0.5, 4500, 640, 20], [1200, 0, 0.5, 3600, 640, 18]];
const ciglio = profilo([[-40, 1120], [900, 1150], [2000, 1186], [3200, 1190], [4300, 1150], [W + 40, 1110]]);
/** Dove l'erba non cresce. */
const nuda = (x: number, y: number) => Math.sin(x * 0.004 + y * 0.01) > -0.1;
const erba = prateria(W, VERDI_CONCA, { da: 0, a: W, alto: ciglio, fondo: 1790, fitto: 8, h: [18, 50], seme: 5201, libero: nuda });

export const luogo: Luogo = {
  id: "aperto",
  misura: { w: W, h: H, cx: 2600, cy: 860, z0: 0.64, zMin: 0.61 },
  terra: () => TERRA,
  suolo: erbaTranne(nuda),
  strati: [
    ...distesa({ w: W, h: H, or: 560, seme: 1, nubi: 1, vie: VIE, mandrie: true }),
    {
      id: "falde",
      p: 0.42,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        verde(c, l, PRIMAVERA, { da: 0, a: W, alto: (x) => 1010 + Math.sin(x * 0.0013 + 1) * 26, fondo: 1500, seme: 5203, velo: 0.16, scala: 1.2 });
        // le due spalle dei monti: la porta da cui si guarda
        montagna(c, l, { pts: [[-60, 60], [260, 240], [520, 330], [800, 560], [1050, 800], [1330, 1020], [1500, 1150], [1660, 1270], [1880, 1420]], base: 1420, seme: 5207, velo: 0.1, neve: -1, scala: 1.7, ombra: "#6c6a72", sole: "#d0c0a4" });
        montagna(c, l, { pts: [[3340, 1420], [3560, 1270], [3720, 1150], [3900, 1010], [4150, 800], [4380, 520], [4700, 330], [W + 60, 90]], base: 1420, seme: 5209, velo: 0.1, neve: -1, scala: 1.7, ombra: "#6c6a72", sole: "#d0c0a4" });
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 1080, h: 150, seme: 5211, forza: 0.5 }),
    },
    {
      id: "ciglio",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        pianoDiRoccia(c, l, { da: 0, a: W, alto: ciglio, fondo: H, seme: 5213, erba: 1 });
        for (const [x, w, h] of [[380, 420, 420], [820, 190, 140], [4760, 430, 450], [4300, 170, 120]]) massoTondo(c, l, { x, y: ciglio(x) + 60, w, h, seme: x });
        return k;
      },
      vivo: erba.dietro,
    },
  ],
  vivo: erba.davanti,
  aria,
};
