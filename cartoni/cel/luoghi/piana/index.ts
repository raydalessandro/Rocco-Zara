// La prima discesa: la neve finisce, comincia l'erba secca, e poi una piana vuota e grigia (ep12 s18-s19).

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp, dado, lerp, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { nebbia } from "../../attrezzi/mondo/lago";
import { profilo, stendiErba } from "../../attrezzi/mondo/natura";
import { type Verdi, colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { ERBA, NEVE_BATTUTA } from "../../attrezzi/mondo/suolo";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { montagna } from "../forterocca/comune/monti";
import { distesa, verde } from "../aperto/comune/distesa";
import { massoTondo } from "../vespro/comune/sassi";

const W = 9000;
const H = 1800;
/** L'erba grigia della piana. */
const GRIGI: Verdi = { ombra: "#77756a", sole: "#b0a88f", fondo: "#66645a", secco: "#c0b391", punta: "#ded4b8" };
const giu = profilo([[-40, 1130], [1100, 1180], [2300, 1290], [3500, 1370], [W + 40, 1380]]);
/** Dove finisce la neve, e dove comincia la piana vera. */
export const FINE_NEVE = 1900;
export const PIANA = 4200;
const alto = (x: number) => giu(x) - 180;
/** Dove resta la neve, a chiazze. */
const nevosa = (x: number, y: number) => x < FINE_NEVE + 500 && Math.sin(x * 0.011 + y * 0.02) + (x - FINE_NEVE) / 420 < 0.3;
const erba = prateria(W, GRIGI, { da: 900, a: W, alto, fondo: 1790, fitto: 11, h: [18, 60], seme: 7601, libero: nevosa });

export const luogo: Luogo = {
  id: "piana",
  misura: { w: W, h: H, cx: 2200, cy: 900, z0: 0.66, zMin: 0.61 },
  terra: giu,
  suolo: (x, y) => (nevosa(x, y) ? NEVE_BATTUTA : ERBA),
  strati: [
    ...distesa({ w: W, h: H, or: 860, seme: 33, nubi: 4, verdi: GRIGI, neve: 0.15 }),
    {
      id: "indietro",
      p: 0.5,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        montagna(c, l, { pts: [[-60, 360], [500, 480], [1000, 620], [1500, 800], [2100, 960], [2500, 1010]], base: 1300, seme: 7603, velo: 0.22, neve: 1, scala: 1.6 });
        verde(c, l, GRIGI, { da: 0, a: W, alto: (x) => 1000 + Math.sin(x * 0.0011) * 14, fondo: 1400, seme: 7605, velo: 0.16, scala: 1.3 });
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 1000, h: 130, seme: 7607, forza: 0.8 }),
    },
    {
      id: "discesa",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        stendiErba(c, { w: W, h: H, alto, colore: colorePrato(l, W, GRIGI), seme: 7609 });
        const r = dado(7611);
        // la neve si ritira a chiazze, sempre più rade
        for (let i = 0; i < 9000; i++) {
          const x = r() * (FINE_NEVE + 900);
          const y = lerp(alto(x), H, r());
          const quanta = clamp((FINE_NEVE + 300 - x) / 900) * 2.6 - 1.3;
          const m = Math.sin(x * 0.006 + y * 0.004) + Math.sin(y * 0.021 - x * 0.003) * 0.8;
          if (m > quanta * 1.4) continue;
          pennellata(c, x, y + 6, 90 + r() * 70, 20, 0.07, t(mix(m > quanta * 1.4 - 0.4 ? "#b9c6d6" : "#d8e3ee", "#ffffff", r() * 0.7)), r, 0.8);
        }
        for (const [x, dy, w, h] of [[2700, -110, 130, 66], [5600, -120, 90, 42], [7700, 190, 150, 74]]) massoTondo(c, l, { x, y: giu(x) + dy, w, h, seme: x });
        return k;
      },
      vivo: erba.dietro,
    },
  ],
  vivo: erba.davanti,
  aria,
};
