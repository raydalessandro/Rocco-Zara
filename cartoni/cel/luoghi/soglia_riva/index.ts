// La riva col canneto, sotto la Soglia: acqua ferma, nebbia bassa, le canne, e il ramo
// secco dove si posa la gazza.

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { type P, clamp, curva, dado, lerp, liscio, mix } from "../../motore/numeri";
import { pennellata, sfuma } from "../../motore/pittura";
import { type Canneto, canneto, folto } from "../../attrezzi/mondo/canne";
import { ciuffi } from "../../attrezzi/mondo/ciuffi";
import { dipingiCielo, dipingiNuvole } from "../../attrezzi/mondo/cieli";
import { type Specchio, acquaViva, nebbia } from "../../attrezzi/mondo/lago";
import { dipingiLontano, lontanoVivo } from "../soglia/comune/lontano";
import { alPiede, stendiErba, legno, masso } from "../../attrezzi/mondo/natura";
import { type Verdi, colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { ERBA } from "../../attrezzi/mondo/suolo";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { aria, cieloVivo } from "../../attrezzi/mondo/tempesta";

const W = 4400;
const H = 1800;
const OR = 800;
const TERRA = 1240;
/** l'orlo dell'acqua: a sinistra il lago arriva fin sotto di noi, a destra è terra */
const riva = (x: number) => 1168 + 520 * Math.pow(clamp((1500 - x) / 1500), 1.35) + Math.sin(x * 0.0042) * 12 + Math.sin(x * 0.011) * 5;

const VERDI: Verdi = { ombra: "#5d8048", sole: "#a0a350", fondo: "#4a6a3c", secco: "#bfae64", punta: "#e6e494" };
const prato = prateria(W, VERDI, {
  da: 0, a: W, alto: (x) => riva(x) + 26 + 34 * clamp((1700 - x) / 700), fondo: 1780, fitto: 11, h: [26, 86], seme: 137,
  fiori: { quanti: 0.03, colori: ["#fffaf0", "#ffd24d"] },
});
const VISTA = { w: W, h: H, or: OR, riva: W + 500, mille: 2.2 };
/** l'acqua vicina, sullo stesso piano delle canne */
const VICINA: Specchio = { or: 1010, fondo: 1560, da: () => 0, a: (y) => (y < 1168 ? W : 1440 - 1500 * Math.pow(clamp((y - 1168) / 520), 1 / 1.35)), seme: 143, n: 380, scala: 1.15, mille: 5.5 };

/** Il canneto: `DIETRO` alle figure, `DAVANTI` solo ai lati, per non coprirle. */
export const CANNETO = { da: 1250, a: 4100 } as const;
/** attorno al ramo secco le canne sono rade e basse: la gazza si deve vedere */
const radura = (x: number) => clamp((x - 1880) / 160) * clamp((2620 - x) / 120);
const DIETRO: Canneto = {
  da: 1180, a: 4300, y: [1104, 1186], h: [330, 560], n: 760, seme: 149, specchio: 170,
  fitto: (x) => clamp((x - 1180) / 420) * (1 - 0.75 * radura(x)) * clamp(0.75 + 0.5 * Math.sin(x * 0.0081 + 1)),
  alte: (x) => (0.86 + 0.14 * Math.sin(x * 0.0094) + 0.1 * Math.sin(x * 0.023 + 2)) * (0.62 + 0.38 * clamp((x - 1180) / 500)) * (1 - 0.42 * radura(x)),
};
const LATI: Canneto = { da: 3560, a: 4300, y: [1330, 1420], h: [440, 640], n: 90, seme: 151 };

/** Il ramo secco sopra la riva: dove poggiano le zampe della gazza. */
export const POSATOIO = { x: 2206, y: 742 } as const;

export const luogo: Luogo = {
  id: "soglia_riva",
  misura: { w: W, h: H, cx: 2100, cy: 900, z0: 0.66, zMin: 0.61 },
  terra: (x) => Math.max(TERRA, riva(x) + 40),
  suolo: ERBA,
  strati: [
    { id: "cielo", p: 0.1, dipingi: (l) => dipingiCielo(l, { w: W, h: H, or: OR }) },
    { id: "nuvole", p: 0.16, deriva: 3.2, dipingi: (l, n) => dipingiNuvole(l, n + 2, { w: W, h: H, or: OR }), vivo: (pn, f) => cieloVivo(pn, f, { w: W, or: OR }) },
    { id: "lontano", p: 0.32, dipingi: (l) => dipingiLontano(l, VISTA), vivo: lontanoVivo(VISTA) },
    {
      id: "riva",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const T = TAVOLOZZE[l];
        const r = dado(157);
        // l'acqua vicina: in alto sfuma in quella lontana
        for (let i = 0; i < 5200; i++) {
          const v = Math.pow(r(), 0.8);
          const y = lerp(1000, H, v);
          pennellata(c, r() * W, y, 90 + r() * 200, 6 + v * 20, 0, mix(sfuma(T.acqua, clamp(0.42 + v * 0.7)), r() < 0.2 ? T.riflesso : "#35586a", r() * 0.24), r, 0.5 * liscio((y - 1000) / 130));
        }
        c.globalCompositeOperation = "destination-over";
        const g = c.createLinearGradient(0, 1080, 0, 1180);
        const pieno = sfuma(T.acqua, 0.7);
        g.addColorStop(0, `${pieno}00`);
        g.addColorStop(1, pieno);
        c.fillStyle = g;
        c.fillRect(0, 1080, W, H - 1080);
        c.globalCompositeOperation = "source-over";
        // la terra bagnata, poi il prato
        const colore = colorePrato(l, W, VERDI);
        folto(c, l, DIETRO);
        for (let i = 0; i < 5200; i++) {
          const x = r() * W;
          const largo = 26 + 44 * clamp((1700 - x) / 700);
          const d = r() + r() - 1; // −1 nell'acqua … 1 verso il prato
          const bagnata = clamp(0.55 - d * 0.8);
          pennellata(c, x, riva(x) + 14 + d * largo, 46 + r() * 80, 5 + r() * 5, Math.atan((riva(x + 20) - riva(x - 20)) / 40) * 0.6, t(mix("#b9a47a", "#6f6a58", bagnata)), r, 0.55 * (1 - Math.max(0, -d) * 0.75));
        }
        stendiErba(c, { w: W, h: H, alto: (x) => riva(x) + 26 + 34 * clamp((1700 - x) / 700), colore, seme: 163 });
        // il ramo secco, da un ceppo sulla riva: si allunga sull'acqua verso sinistra
        const col = (s: number) => t(mix("#5a4c44", "#b9a68c", s));
        const R = dado(173);
        const tronco: P[] = [[2470, 1232], [2446, 1080], [2466, 940], [2440, 826]];
        const lungo = curva(tronco, 8);
        const disegna = (Q: readonly P[], g0: number, g1: number) => {
          for (const [dx, s, kk] of [[0, 0.1, 1], [0.24 * T.lato, 0.75, 0.42]]) {
            c.fillStyle = col(s);
            for (let i = 1; i < Q.length; i++) {
              const w0 = lerp(g0, g1, (i - 1) / (Q.length - 1));
              const w1 = lerp(g0, g1, i / (Q.length - 1));
              const [ax, ay] = Q[i - 1];
              const [bx, by] = Q[i];
              const n = Math.hypot(bx - ax, by - ay) || 1;
              const nx = -(by - ay) / n;
              const ny = (bx - ax) / n;
              c.beginPath();
              c.moveTo(ax + nx * w0 * kk + dx * w0, ay + ny * w0 * kk);
              c.lineTo(bx + nx * w1 * kk + dx * w1, by + ny * w1 * kk);
              c.lineTo(bx - nx * w1 * kk + dx * w1, by - ny * w1 * kk);
              c.lineTo(ax - nx * w0 * kk + dx * w0, ay - ny * w0 * kk);
              c.fill();
            }
          }
        };
        disegna(lungo, 34, 20);
        disegna(curva([[2446, 850], [2380, 800], [2290, 768], [POSATOIO.x, POSATOIO.y + 8], [2110, 734], [2030, 744]], 8), 17, 4);
        disegna(curva([[2442, 840], [2470, 740], [2526, 660], [2540, 580]], 8), 15, 3);
        legno(c, col, [2500, 690], -0.5, 90, 7, R, 2, T.lato);
        legno(c, col, [2300, 772], -2.1, 60, 5, R, 1, T.lato);
        legno(c, col, [2454, 1000], -0.35, 80, 8, R, 1, T.lato);
        legno(c, col, [2120, 736], 2.6, 46, 4, R, 1, T.lato);
        for (const m of [{ x: 2480, y: 1262, w: 90, h: 46, seme: 43 }, { x: 1560, y: riva(1560) + 62, w: 110, h: 62, seme: 44 }, { x: 1390, y: riva(1390) + 44, w: 64, h: 36, seme: 45 }]) {
          masso(c, l, { ...m, muschio: 1, bagnato: 0.3 });
          alPiede(c, m, colore, 34);
        }
        return k;
      },
      vivo(pn, f) {
        acquaViva(pn, f, VICINA);
        canneto(pn, f, DIETRO);
        nebbia(pn, f, { da: 0, a: W, y: 1150, h: 270, seme: 23, forza: 0.5 });
        prato.dietro(pn, f);
      },
    },
  ],
  vivo(pn, f) {
    prato.davanti(pn, f);
    canneto(pn, f, LATI);
  },
  aria,
  primoPiano: ciuffi(["#5a6a38", "#9a8440", "#e2c884"], 14),
};
