// L'abbeveratoio di pietra: in basso, sul bordo, il cerchietto storto di Rocco bambino; sopra,
// più grande, il conto del tributo, che il Popolo non sa leggere ma sa pesare (ep09 s08, s09, s18).

import type { Fotogramma, Luogo, NomeLuce, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp, dado, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { stendiErba } from "../../attrezzi/mondo/natura";
import { colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { erbaTranne } from "../../attrezzi/mondo/suolo";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { tempoAria } from "../../attrezzi/mondo/vento";
import { blocco } from "../forterocca/comune/pietra";
import { cerchietto } from "../aperto/comune/cerchietto";
import { PRIMAVERA, distesa, riga, verde } from "../aperto/comune/distesa";

const W = 5000;
const H = 1800;
export const TERRA = 1400;
/** Il segno di Rocco, sul bordo. Per rifarlo inciso da piccolo: inserto `cerchietto` con questi numeri. */
export const SEGNO = { x: 2330, y: 1176, R: 52 } as const;
/** Dove stanno le righe del conto: la zampa ci passa dall'alto in basso, fino al segno. */
export const CONTO = { da: 1560, a: 3100, alto: 520, basso: 990 } as const;
const VASCA = { da: 1420, a: 3240, orlo: 1070, base: 1300 } as const;
/** La goccia: ogni quanto cade, in secondi. */
export const GOCCIA = { x: 2930, y0: 1010, ogni: 2.4 } as const;
/** Dove l'erba non cresce. */
const nuda = (x: number, y: number) => (x > VASCA.da - 60 && x < VASCA.a + 60 && y < 1330) || y > 1470;
const erba = prateria(W, PRIMAVERA, { da: 0, a: W, alto: () => 1190, fondo: 1790, fitto: 12, h: [18, 50], seme: 5301, libero: nuda, fiori: { quanti: 0.05, colori: ["#fff6e0", "#f2cf4e"] } });

function conto(c: CanvasRenderingContext2D, l: NomeLuce): void {
  const t = tono(l);
  const r = dado(5303);
  c.lineCap = "round";
  const tacca = (x: number, y: number, h: number, g: number) => {
    for (const [d, w, col] of [[g * 0.5, g * 1.1, "#efe6cc"], [0, g, "#57504c"]] as const) {
      c.strokeStyle = t(col);
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x + d, y);
      c.lineTo(x + d + h * 0.04, y + h);
      c.stroke();
    }
  };
  for (let j = 0; j < 9; j++) {
    const y = CONTO.alto + j * 52;
    for (let x = CONTO.da + r() * 20; x < CONTO.a - 20; ) {
      const n = 3 + ((r() * 5) | 0);
      for (let i = 0; i < n; i++) tacca(x + i * 13, y, 32, 4.6);
      if (r() < 0.55) {
        c.strokeStyle = t("#57504c");
        c.lineWidth = 4.6;
        c.beginPath();
        c.moveTo(x - 7, y + 25);
        c.lineTo(x + n * 13 - 4, y + 8);
        c.stroke();
      }
      x += n * 13 + 16 + r() * 16;
    }
  }
}

export const luogo: Luogo = {
  id: "abbeveratoio",
  misura: { w: W, h: H, cx: 2330, cy: 920, z0: 0.7, zMin: 0.61 },
  terra: () => TERRA,
  suolo: erbaTranne(nuda),
  strati: [
    ...distesa({ w: W, h: H, or: 760, seme: 5, nubi: 5, vie: [[-100, 70, 3, W + 100, 50, 3], [600, 0, 0.6, 1700, 640, 24]], mandrie: true }),
    {
      id: "mezzo",
      p: 0.55,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        verde(c, l, PRIMAVERA, { da: 0, a: W, alto: (x) => 1010 + Math.sin(x * 0.0015) * 10, fondo: 1420, seme: 5305, velo: 0.14, scala: 1.3 });
        riga(c, l, [-20, 1070, 12, W + 20, 1064, 12], 0.12, 5307);
        return k;
      },
    },
    {
      id: "pietra",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const r = dado(5309);
        stendiErba(c, { w: W, h: H, alto: () => 1190, colore: colorePrato(l, W, PRIMAVERA), seme: 5311 });
        // la terra pestata da chi viene a bere
        for (let i = 0; i < 1500; i++) {
          const u = r() * 2 - 1;
          pennellata(c, 2330 + u * 1500, 1330 + r() * 150 * (1 - u * u * 0.5), 80, 11, 0, t(mix("#83704f", "#cdb68a", r())), r, 0.5 * (1 - u * u));
        }
        c.fillStyle = "rgba(40,36,40,.4)";
        c.fillRect(VASCA.da - 20, VASCA.base - 10, VASCA.a - VASCA.da + 40, 34);
        // la lastra dietro, col conto
        for (const [a, b, y0, y1] of [[1462, 2050, 476, 462], [2054, 2650, 452, 460], [2654, 3198, 474, 492]] as const) blocco(c, l, [[a, y0], [b, y1], [b + 2, 1090], [a - 2, 1090]], r);
        for (let i = 0; i < 260; i++) pennellata(c, 1500 + r() * 1660, 480 + r() * 560, 120, 16, (r() - 0.5) * 0.2, t(mix("#a3997f", "#dfd3b3", r())), r, 0.3);
        conto(c, l);
        // la vasca: l'acqua, e il bordo consumato in mezzo, dove si appoggiano i colli
        const consumo = (x: number) => 16 * Math.exp(-(((x - 2330) / 420) ** 2));
        c.fillStyle = t("#4d4a48");
        c.fillRect(VASCA.da + 40, 1040, VASCA.a - VASCA.da - 80, 60);
        c.fillStyle = mix(TAVOLOZZE[l].riflesso, t("#5f8794"), 0.55);
        c.fillRect(VASCA.da + 50, 1062, VASCA.a - VASCA.da - 100, 40);
        for (let i = 0; i < 6; i++) {
          const [x0, x1] = [VASCA.da + (i * 1820) / 6, VASCA.da + ((i + 1) * 1820) / 6];
          if (i !== 2 && i !== 3) blocco(c, l, [[x0, VASCA.orlo], [x1 - 5, VASCA.orlo], [x1 - 5, VASCA.base], [x0, VASCA.base]], r);
          if (i === 2) blocco(c, l, [[x0, VASCA.orlo + 6], [x0 + 602, VASCA.orlo + 6], [x0 + 602, VASCA.base], [x0, VASCA.base]], r);
        }
        for (let x = 1900; x < 2760; x += 7) pennellata(c, x, VASCA.orlo + consumo(x) * 0.6, 60, 14, 0, t(mix("#e0d5b8", "#fbf1d4", r())), r, 0.4);
        cerchietto(c, l, SEGNO);
        // il muschio, dove cola
        for (let i = 0; i < 260; i++) {
          const v = r();
          pennellata(c, GOCCIA.x + (r() - 0.5) * 70 * (1 + v), 1080 + v * 210, 30, 9, Math.PI / 2, t(mix("#4f6440", "#8d9a58", r())), r, 0.4 * (1 - v * 0.5));
        }
        // la bocca d'acqua
        blocco(c, l, [[GOCCIA.x - 46, 944], [GOCCIA.x + 46, 944], [GOCCIA.x + 34, 1004], [GOCCIA.x - 34, 1004]], r);
        return k;
      },
      vivo(pn: Penna, f: Fotogramma) {
        erba.dietro(pn, f);
        const { c } = pn;
        const u = (tempoAria(f) / GOCCIA.ogni) % 1;
        c.save();
        c.fillStyle = mix(TAVOLOZZE[f.fondale].riflesso, "#ffffff", 0.4);
        const cade = clamp((u - 0.8) / 0.12);
        if (u < 0.92) {
          c.beginPath();
          c.ellipse(GOCCIA.x, GOCCIA.y0 + 54 * cade * cade, 4 + 3 * clamp(u / 0.8) * (1 - cade * 0.4), 5 + 6 * clamp(u / 0.8), 0, 0, 7);
          c.fill();
        }
        const o = (u + 0.08) % 1;
        c.strokeStyle = c.fillStyle;
        c.lineWidth = 3;
        c.globalAlpha = Math.max(0, 0.8 - o * 1.6);
        c.beginPath();
        c.ellipse(GOCCIA.x, 1072, 10 + o * 190, 3 + o * 9, 0, 0, 7);
        c.stroke();
        c.restore();
      },
    },
  ],
  vivo: erba.davanti,
  aria,
};
