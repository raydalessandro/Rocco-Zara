// cartoni/cel/luoghi/soglia/index.ts — la cima della Soglia di Spondalta.
//
// Da qui si vedono tutti e due i mondi: a sinistra il lago e i monti, a destra
// l'Aperto. Quello che i sei punti della collina hanno in comune (cieli, erba,
// acqua, massi, tempesta) sta in ./comune.

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { ciuffi } from "../../attrezzi/mondo/ciuffi";
import { dipingiCielo, dipingiNuvole } from "../../attrezzi/mondo/cieli";
import { dipingiLontano, lontanoVivo } from "./comune/lontano";
import { alPiede, stendiErba, masso, sottoI } from "../../attrezzi/mondo/natura";
import { type Verdi, colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { aria, cieloVivo } from "../../attrezzi/mondo/tempesta";

const W = 3000;
const H = 1700;
const OR = 930;
/** dove poggiano le zampe */
const TERRA = 1190;
const alto = (x: number) => TERRA - 50 + Math.pow((x - 1500) / 1500, 2) * 150 + Math.sin(x * 0.004) * 10;

const VERDI: Verdi = { ombra: "#6f8f45", sole: "#c4b04c", fondo: "#4f7038", secco: "#e2c86c", punta: "#f4e79c" };
const MASSI = [
  { x: 620, y: alto(620) + 40, w: 150, h: 120, seme: 5 },
  { x: 790, y: alto(790) + 52, w: 62, h: 44, seme: 12 },
  { x: 2520, y: alto(2520) + 30, w: 120, h: 86, seme: 8 },
];
const prato = prateria(W, VERDI, {
  da: 0, a: W, alto, fondo: 1640, fitto: 13, h: [24, 78], seme: 47, libero: sottoI(MASSI),
  fiori: { quanti: 0.075, colori: ["#fffaf0", "#fffaf0", "#ffd24d", "#a9a4e6"] },
});
const VISTA = { w: W, h: H, or: OR, riva: 1510 };

export const luogo: Luogo = {
  id: "soglia",
  misura: { w: W, h: H, cx: 1500, cy: 860, z0: 0.66, zMin: 0.645 },
  // a sinistra e a destra il dosso scende
  terra: (x) => Math.max(TERRA, alto(x) + 34),
  suolo: { tipo: "erba" },
  strati: [
    { id: "cielo", p: 0.12, dipingi: (l) => dipingiCielo(l, { w: W, h: H, or: OR }) },
    { id: "nuvole", p: 0.2, deriva: 3.2, dipingi: (l, n) => dipingiNuvole(l, n, { w: W, h: H, or: OR }), vivo: (pn, f) => cieloVivo(pn, f, { w: W, or: OR }) },
    { id: "lontano", p: 0.36, dipingi: (l) => dipingiLontano(l, VISTA), vivo: lontanoVivo(VISTA) },
    {
      id: "prato",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const colore = colorePrato(l, W, VERDI);
        stendiErba(c, { w: W, h: H, alto, colore, seme: 47 });
        for (const m of MASSI) {
          masso(c, l, m);
          alPiede(c, m, colore);
        }
        return k;
      },
      vivo: prato.dietro,
    },
  ],
  vivo: prato.davanti,
  aria,
  primoPiano: ciuffi(["#4f7436", "#8f963f", "#e8d27a"]),
};
