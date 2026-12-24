// Il guado piccolo, all'alba: sulla riva due tagli di corno, freschi, dove l'acqua tiene. Accanto
// c'è il posto per il cerchietto nuovo, senza niente sopra (ep09 s20, s21).

import type { Luogo, NomeLuce } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp, dado, lerp, liscio, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { acquaViva, nebbia } from "../../attrezzi/mondo/lago";
import { stendiErba } from "../../attrezzi/mondo/natura";
import { colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { ACQUA_BASSA, DURO, ERBA } from "../../attrezzi/mondo/suolo";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { stendiAcqua } from "../vespro/comune/acqua";
import { ghiaia, massoTondo } from "../vespro/comune/sassi";
import { lastra } from "../coppelle/comune/lastra";
import { PRIMAVERA, distesa, riga, verde } from "../aperto/comune/distesa";

const W = 4800;
const H = 1800;
export const TERRA = 1330;
/** La pietra piatta della riva: i tagli di Sodo, e dove Rocco incide (inserto `cerchietto`). */
export const TAGLI = { x: 1900, y: 1440 } as const;
export const SEGNO = { x: 2130, y: 1446, R: 52, schiaccia: 0.5 } as const;
/** L'acqua: si entra qui e si esce a destra. */
export const ACQUA = { da: 2620, a: 3500 } as const;
const bordo = (y: number, d: -1 | 1) => {
  const k = Math.sqrt(clamp((y - 1144) / 260));
  return lerp(3560, d < 0 ? ACQUA.da : ACQUA.a, k) + Math.max(0, y - 1300) * (d < 0 ? -0.62 : 0.2) + Math.sin(y * 0.013 + d) * 34 * k;
};
/** Dove l'erba non cresce. */
const nuda = (x: number, y: number) => (x > bordo(y, -1) - 90 && x < bordo(y, 1) + 90) || Math.hypot((x - 2010) / 460, (y - 1450) / 120) < 1.08 || (y > 1270 && y < 1390);
const erba = prateria(W, PRIMAVERA, { da: 0, a: W, alto: () => 1140, fondo: 1790, fitto: 14, h: [20, 60], seme: 5601, libero: nuda, fiori: { quanti: 0.05, colori: ["#fff6e0", "#f2cf4e"] } });

function taglio(c: CanvasRenderingContext2D, l: NomeLuce, x: number, y: number): void {
  const t = tono(l);
  for (const [dx, dy, g, col] of [[5, 5, 19, "#fff5da"], [0, 0, 17, "#7b6a55"], [-2, -2, 8, "#403735"]] as const) {
    c.strokeStyle = t(col);
    c.lineWidth = g;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x - 34 + dx, y + 36 + dy);
    c.quadraticCurveTo(x - 6 + dx, y - 4 + dy, x + 44 + dx, y - 34 + dy);
    c.stroke();
  }
}
export const luogo: Luogo = {
  id: "guado_piccolo",
  misura: { w: W, h: H, cx: 2400, cy: 930, z0: 0.7, zMin: 0.61 },
  // nel guado il fondo è un palmo più giù della via
  terra: (x) => TERRA + 34 * liscio(clamp((x - bordo(TERRA, -1)) / 160)) * liscio(clamp((bordo(TERRA, 1) - x) / 160)),
  suolo: (x, y) => (x > bordo(y, -1) && x < bordo(y, 1) ? ACQUA_BASSA : nuda(x, y) ? DURO : ERBA),
  strati: [
    ...distesa({ w: W, h: H, or: 760, seme: 11, nubi: 1, vie: [[-100, 80, 3, W + 100, 60, 3]], mandrie: true }),
    {
      id: "mezzo",
      p: 0.55,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        verde(c, l, PRIMAVERA, { da: 0, a: W, alto: (x) => 1010 + Math.sin(x * 0.0015) * 10, fondo: 1420, seme: 5603, velo: 0.16, scala: 1.3 });
        riga(c, l, [-20, 1076, 12, W + 20, 1070, 12], 0.12, 5605);
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 1090, h: 130, seme: 5607, forza: 0.9 }),
    },
    {
      id: "riva",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const r = dado(5609);
        stendiErba(c, { w: W, h: H, alto: () => 1140, colore: colorePrato(l, W, PRIMAVERA), seme: 5611 });
        for (let i = 0; i < 2600; i++) pennellata(c, r() * W, 1330 + (r() - 0.5) * 130, 90, 11, 0, t(mix("#93805f", "#e3d3ab", r())), r, 0.55);
        c.save();
        c.beginPath();
        for (let y = 1144; y <= H; y += 6) c.lineTo(bordo(y, -1), y);
        for (let y = H; y >= 1144; y -= 6) c.lineTo(bordo(y, 1), y);
        c.closePath();
        c.lineWidth = 60;
        c.strokeStyle = t("#a8977b");
        c.stroke();
        c.clip();
        stendiAcqua(c, l, { da: 1900, a: 4000, or: 1060, fondo: H, seme: 5613 });
        c.restore();
        ghiaia(c, l, { da: 2100, a: 3900, alto: () => 1140, fondo: H, seme: 5615, dove: (x, y) => Math.max(0, 1 - Math.min(Math.abs(x - bordo(y, -1)), Math.abs(x - bordo(y, 1))) / 70) });
        for (const [x, y, w, h] of [[2900, 1210, 100, 50], [3700, 1190, 130, 70], [3900, 1206, 200, 150], [900, 1190, 170, 130]]) massoTondo(c, l, { x, y, w, h, seme: x });
        lastra(c, l, { x: 2010, y: 1450, a: 430, b: 104, spessore: 26, seme: 5617, cerchi: [] });
        taglio(c, l, TAGLI.x - 46, TAGLI.y);
        taglio(c, l, TAGLI.x + 34, TAGLI.y + 4);
        return k;
      },
      vivo(pn, f) {
        erba.dietro(pn, f);
        acquaViva(pn, f, { or: 1140, fondo: 1790, da: (y) => bordo(y, -1) + 30, a: (y) => bordo(y, 1) - 30, seme: 5619, n: 190, scala: 0.9, mille: 3 });
      },
    },
  ],
  vivo: erba.davanti,
  aria,
};
