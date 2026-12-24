// La prima salita fuori porta: la città indietro, bianca, e in basso, piccolo, il posto di blocco
// con la colonna ferma (ep11 s16-s18).

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { dado, mix } from "../../motore/numeri";
import { nebbia } from "../../attrezzi/mondo/lago";
import { stendiErba } from "../../attrezzi/mondo/natura";
import { colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { erbaTranne } from "../../attrezzi/mondo/suolo";
import { TAVOLOZZE } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { carico } from "../aperto/comune/carichi";
import { INVERNO, distesa, verde, verso, via } from "../aperto/comune/distesa";
import { gelata, mura, profiloDiCitta, selciato } from "../anguicorte/comune/citta";

const W = 5600;
const H = 1800;
export const TERRA = 1400;
/** Il posto di blocco, nel piano "lontano": terra a `y`; una figura lì sta a scala `s`. */
export const BLOCCO = { x: 2480, y: 1120, p: 0.6, s: 0.3 } as const;
const poggio = (x: number) => 1236 + 26 * Math.sin(x * 0.0011 + 1);
/** Dove l'erba non cresce. */
const nuda = (_x: number, y: number) => y > 1290 && y < 1610;
const erba = prateria(W, INVERNO, { da: 0, a: W, alto: poggio, fondo: 1790, fitto: 12, h: [20, 58], seme: 7301, libero: nuda });

export const luogo: Luogo = {
  id: "anguicorte_lontana",
  misura: { w: W, h: H, cx: 2700, cy: 960, z0: 0.68, zMin: 0.61 },
  terra: () => TERRA,
  suolo: erbaTranne(nuda),
  strati: [
    ...distesa({ w: W, h: H, or: 760, seme: 31, nubi: 1, verdi: INVERNO, neve: 0.35 }),
    {
      id: "citta",
      p: 0.45,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        verde(c, l, INVERNO, { da: 0, a: W, alto: () => 860, fondo: 1400, seme: 7303, velo: 0.22, scala: 1.1 });
        profiloDiCitta(c, l, { x: 2650, y: 810, w: 2100, h: 520, seme: 7305, velo: 0.24 });
        mura(c, l, { da: -20, a: W + 20, cima: 740, base: 930, seme: 7307, passo: 230, corso: 18, velo: 0.16, vani: [[2550, 2660]] });
        c.fillStyle = mix("#3b3d4a", TAVOLOZZE[l].foschia.colore, 0.25);
        c.fillRect(2550, 790, 110, 142);
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 930, h: 110, seme: 7309, forza: 0.7 }),
    },
    {
      id: "blocco",
      p: BLOCCO.p,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        verde(c, l, INVERNO, { da: 0, a: W, alto: (x) => 1000 + Math.sin(x * 0.0016) * 10, fondo: 1500, seme: 7311, velo: 0.1, scala: 1.3 });
        verso(c, l, { da: [2612, 1000, 44], a: [2490, 1100, 130], velo: 0.08, seme: 7313 });
        verso(c, l, { da: [2560, 1120, 170], a: [3900, 1420, 520], velo: 0.04, seme: 7315 });
        c.save();
        c.beginPath();
        c.ellipse(BLOCCO.x, BLOCCO.y - 6, 620, 66, 0, 0, 7);
        c.clip();
        selciato(c, l, { da: BLOCCO.x - 640, a: BLOCCO.x + 640, alto: () => BLOCCO.y - 76, fondo: BLOCCO.y + 70, seme: 7317, prima: 10, ultima: 18, gelo: gelata(l) * 0.5 });
        c.restore();
        // la colonna: carichi in fila, piccoli
        const r = dado(7319);
        for (let i = 0; i < 6; i++) carico(c, l, { x: BLOCCO.x - 520 + i * 74 + r() * 20, y: BLOCCO.y - 50, che: i % 2 ? "balle" : "sacchi", seme: 7321 + i, s: 0.13 });
        return k;
      },
    },
    {
      id: "poggio",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        stendiErba(c, { w: W, h: H, alto: poggio, colore: colorePrato(l, W, INVERNO), seme: 7323 });
        via(c, l, { da: -20, a: W + 20, alto: 1306, fondo: 1590, seme: 7325, gelo: 0.1 });
        return k;
      },
      vivo: erba.dietro,
    },
  ],
  vivo: erba.davanti,
  aria,
};
