// Le Coppelle: sul colle dietro Rivalba, pietre larghe con sopra le conche tonde, a cerchi.
// Di notte sono piene di luna. Sotto, il lago e le case.

import type { Luogo, NomeLuce } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { TAU, clamp, curva, dado, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { ciuffi } from "../soglia/comune/ciuffi";
import { nebbia } from "../soglia/comune/lago";
import { alPiede, stendiErba } from "../soglia/comune/natura";
import { colorePrato, prateria } from "../soglia/comune/prateria";
import { TAVOLOZZE, tono } from "../soglia/comune/tavolozza";
import { aria } from "../soglia/comune/tempesta";
import { conRiflesso } from "../vespro/comune/acqua";
import { VERDI_VESPRO, fondoDelLago } from "../vespro/comune/base";
import { palafitta, passerella } from "../vespro/comune/legni";
import { type MassoTondo, massoTondo } from "../vespro/comune/sassi";

const W = 4400;
const H = 1800;
const OR = 700;
const TERRA = 1220;
const alto = (x: number) => 1140 + 150 * Math.pow(clamp(Math.abs(x - 2200) / 2300), 2) + Math.sin(x * 0.006) * 8;

interface Lastra {
  x: number;
  y: number;
  a: number;
  b: number;
  spessore: number;
  seme: number;
  /** i cerchi di conche: centro (−1…1), raggio in frazione di `a`, quante; 0 = una sola, grande, in mezzo */
  cerchi: readonly (readonly [number, number, number, number])[];
}
/** La pietra grande: davanti a lei si annoda. Le figure stanno appena dietro il suo bordo. */
export const PIETRA: Lastra = { x: 2200, y: 1330, a: 620, b: 118, spessore: 40, seme: 1101, cerchi: [[0, 0, 0, 1], [0, 0, 0.2, 7], [0, 0, 0.42, 13], [-0.68, 0.1, 0.13, 6], [0.7, -0.05, 0.13, 6]] };
const ALTRE: readonly Lastra[] = [
  { x: 1130, y: 1262, a: 330, b: 56, spessore: 34, seme: 1103, cerchi: [[0, 0, 0, 1], [0, 0, 0.32, 8]] },
  { x: 3330, y: 1254, a: 360, b: 58, spessore: 36, seme: 1105, cerchi: [[-0.3, 0, 0.24, 6], [0.38, 0.05, 0.26, 7]] },
];
/** Le pietre in piedi, dietro, a cerchio attorno al posto. */
const INTORNO: readonly MassoTondo[] = [
  { x: 640, y: 1216, w: 330, h: 330, seme: 1111, piatto: 0.5 },
  { x: 1480, y: 1160, w: 230, h: 210, seme: 1113, piatto: 0.7 },
  { x: 2960, y: 1164, w: 250, h: 240, seme: 1115, piatto: 0.6 },
  { x: 3780, y: 1222, w: 380, h: 370, seme: 1117, piatto: 0.5 },
];
const su = (L: Lastra, x: number, y: number, m = 26) => ((x - L.x) / (L.a + m)) ** 2 + ((y - L.y - L.spessore * 0.4) / (L.b + m)) ** 2 < 1;
const libero = (x: number, y: number) => su(PIETRA, x, y) || ALTRE.some((L) => su(L, x, y));
const prato = prateria(W, VERDI_VESPRO, { da: 0, a: W, alto, fondo: 1790, fitto: 12, h: [24, 80], seme: 1121, libero, fiori: { quanti: 0.02, colori: ["#fff6e0"] } });

function lastra(c: CanvasRenderingContext2D, luce: NomeLuce, L: Lastra): void {
  const { x, y, a, b, spessore } = L;
  const t = tono(luce);
  const T = TAVOLOZZE[luce];
  const r = dado(L.seme);
  const piene = luce === "notteLuna" || luce === "notteTempesta" || luce === "albaLavata" || luce === "albaFredda";
  const bagnata = luce === "notteTempesta" || luce === "albaLavata";
  const giro = (dy: number, k = 1) => {
    const q = dado(L.seme + 1);
    const f = new Path2D();
    curva(Array.from({ length: 40 }, (_, i) => {
      const u = (i / 40) * TAU;
      const s = k * (0.955 + 0.012 * q() + 0.026 * Math.sin(u * 3 + L.seme) + 0.014 * Math.sin(u * 7 + L.seme * 2));
      return [x + Math.cos(u) * a * s, y + dy + Math.sin(u) * b * s];
    }), 5, true).forEach((p, i) => (i ? f.lineTo(p[0], p[1]) : f.moveTo(p[0], p[1])));
    f.closePath();
    return f;
  };
  c.fillStyle = "rgba(38,46,34,.45)";
  c.fill(giro(spessore + 16, 1.04));
  const sasso = (col: string) => t(bagnata ? mix(col, "#545b66", 0.36) : col);
  for (let d = spessore; d >= 0; d -= 3) {
    c.fillStyle = sasso(mix("#8d8371", "#55524f", d / spessore));
    c.fill(giro(d));
  }
  const sopra = giro(0);
  c.fillStyle = sasso("#b8ab92");
  c.fill(sopra);
  c.save();
  c.clip(sopra);
  for (let i = 0; i < (a * b) / 26; i++) {
    const px = x + (r() * 2 - 1) * a;
    const py = y + (r() * 2 - 1) * b;
    const s = clamp(0.5 + ((px - x) / a) * 0.3 * T.lato - ((py - y) / b) * 0.2 + (r() - 0.5) * 0.5);
    const licheni = Math.sin(px * 0.013 + L.seme) + Math.sin(py * 0.06 - px * 0.007) > 1.25;
    pennellata(c, px, py, 30 + r() * 56, 6 + r() * 7, (r() - 0.5) * 0.35, sasso(licheni ? mix("#9a9462", "#c4b878", r()) : mix("#938873", "#dccfae", s)), r, 0.5);
  }
  const conca = (px: number, py: number, R: number) => {
    const ry = R * 0.4;
    c.fillStyle = sasso("#6f6658");
    c.beginPath();
    c.ellipse(px, py, R, ry, 0, 0, TAU);
    c.fill();
    if (piene) {
      const g = c.createLinearGradient(px - R, 0, px + R, 0);
      const [sc, ch] = luce === "notteLuna" ? ["#93aeda", "#f6f8f4"] : [T.acqua[2][1], T.riflesso];
      g.addColorStop(T.lato > 0 ? 0 : 1, mix(sc, ch, 0.15));
      g.addColorStop(T.lato > 0 ? 1 : 0, mix(sc, ch, 0.8));
      c.fillStyle = g;
    } else c.fillStyle = sasso("#8d826e");
    c.beginPath();
    c.ellipse(px, py + R * 0.07, R * 0.88, ry * 0.8, 0, 0, TAU);
    c.fill();
    if (luce === "notteLuna") {
      // in ogni conca la sua luna
      c.fillStyle = "#fffdf0";
      c.beginPath();
      c.ellipse(px + R * 0.2, py + R * 0.04, R * 0.27, R * 0.13, 0, 0, TAU);
      c.fill();
    }
    c.strokeStyle = sasso("#e6dabb");
    c.lineWidth = Math.max(1.6, R * 0.09);
    c.beginPath();
    c.ellipse(px, py + 1, R, ry, 0, 0.12 * Math.PI, 0.88 * Math.PI);
    c.stroke();
  };
  for (const [cx, cy, k, n] of L.cerchi)
    for (let i = 0; i < n; i++) {
      const u = (i / n) * TAU + k * 5;
      const R = (k === 0 ? 0.07 : 0.034 + 0.02 * k) * a;
      conca(x + (cx + Math.cos(u) * k) * a, y + cy * b + Math.sin(u) * k * a * 0.17, R);
    }
  c.restore();
}

const MISURA: Luogo["misura"] = { w: W, h: H, cx: 2200, cy: 900, z0: 0.66, zMin: 0.61 };

export const luogo: Luogo = {
  id: "coppelle",
  misura: MISURA,
  terra: () => TERRA,
  strati: [
    ...fondoDelLago({ misura: MISURA, w: W, h: H, or: OR, seme: 8, nubi: 8, luna: { x: 2760, y: 330, r: 58 } }),
    {
      id: "case",
      p: 0.4,
      dipingi(l) {
        const k = tela(W, H);
        conRiflesso(contesto(k), { w: W, h: H, y: 930, giu: 70, forza: 0.55, schiaccia: 0.9 }, (d) => {
          const C: [number, number][] = [[1000, 104], [1180, 88], [1370, 112], [1560, 92], [2780, 100], [2960, 118], [3160, 90], [3340, 108]];
          C.forEach(([x], i) => i && x - C[i - 1][0] < 260 && passerella(d, l, { da: C[i - 1][0] + 40, a: x - 40, y: 912, acqua: 931, seme: 1131 + i, s: 0.14, parapetto: true }));
          for (const [x, w] of C) palafitta(d, l, { x, acqua: 931, w, seme: x });
        });
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 940, h: 130, seme: 1133, forza: 0.9 }),
    },
    {
      id: "colle",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const colore = colorePrato(l, W, VERDI_VESPRO);
        stendiErba(c, { w: W, h: H, alto, colore, seme: 1137 });
        for (const m of INTORNO) {
          massoTondo(c, l, m);
          alPiede(c, { x: m.x, y: m.y + 8, w: m.w * 0.5, h: 10, seme: m.seme }, colore, 40);
        }
        for (const L of [...ALTRE, PIETRA]) {
          lastra(c, l, L);
          for (const [d, dy, q] of [[0, 1, 0.5], [-0.62, 0.72, 0.24], [0.62, 0.72, 0.24]]) alPiede(c, { x: L.x + d * L.a, y: L.y + L.spessore + L.b * dy - 6, w: L.a * q, h: 10, seme: L.seme + 7 + d * 3 }, colore, 36);
        }
        return k;
      },
      vivo: prato.dietro,
    },
  ],
  vivo: prato.davanti,
  aria,
  primoPiano: ciuffi(["#5d6039", "#94783c", "#dcbe7a"], 31),
};
