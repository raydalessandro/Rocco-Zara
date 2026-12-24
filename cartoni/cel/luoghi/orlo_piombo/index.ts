// Il mercato dell'Orlo a piombo, «un gioco di sacche»: tende, banchi e ceste visti da sopra (ep06 s11).
// Le figure qui sono pedine: vanno disegnate dall'alto, le mette la regia come cose.

import type { Luogo, NomeLuce } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { TAU, dado, lerp, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { pianoDiRoccia } from "../orlo/comune/cresta";

const W = 3600;
const H = 2000;
type C = CanvasRenderingContext2D;
/** Dove cade l'ombra: sole del mattino, da sinistra in alto. */
export const OMBRA = [46, 34] as const;
/** I banchi: centro, larghezza, profondità. */
export const BANCHI_ALTO = {
  castagne: { x: 760, y: 520, w: 560, h: 300 },
  grande: { x: 1840, y: 960, w: 900, h: 330 },
  frutta: { x: 2900, y: 560, w: 520, h: 290 },
  pelli: { x: 2960, y: 1500, w: 620, h: 300 },
  corde: { x: 760, y: 1500, w: 540, h: 290 },
} as const;
/** Dove si fermano le tre sacche: da Cècca, dalla biscia, e accanto al banco grande, all'ombra di Rocco. */
export const SACCHE = [[1190, 700], [2420, 690], [1560, 1176]] as const;

function vassoio(c: C, l: NomeLuce, q: { x: number; y: number; w: number; h: number }, seme: number, tinte?: readonly [string, string]): void {
  const t = tono(l);
  const r = dado(seme);
  const [x0, y0] = [q.x - q.w / 2, q.y - q.h / 2];
  c.fillStyle = "rgba(62,52,66,.42)";
  c.fillRect(x0 + OMBRA[0], y0 + OMBRA[1], q.w, q.h);
  if (tinte) {
    const n = 9;
    for (let i = 0; i < n; i++) {
      c.fillStyle = t(tinte[i % 2]);
      c.fillRect(x0 + (i * q.w) / n, y0, q.w / n + 0.6, q.h);
      for (let j = 0; j < 12; j++) pennellata(c, x0 + ((i + r()) * q.w) / n, y0 + q.h * (0.12 + 0.76 * r()), q.h * 0.3, 12, Math.PI / 2, t(mix(tinte[i % 2], r() < 0.5 ? "#fff4d6" : "#5a4642", 0.18)), r, 0.4);
    }
    // il colmo della tenda: metà in luce e metà in ombra
    c.fillStyle = "rgba(58,44,58,.2)";
    c.fillRect(x0, q.y, q.w, q.h / 2);
    c.fillStyle = t("#fdf2d0");
    c.fillRect(x0, q.y - 3, q.w, 6);
    return;
  }
  for (let y = y0; y < y0 + q.h; y += 47) {
    c.fillStyle = t(mix("#8f6f51", "#c9a67b", r()));
    c.fillRect(x0, y, q.w, 45);
    for (let j = 0; j < 40; j++) pennellata(c, x0 + 40 + r() * (q.w - 80), y + 6 + r() * 34, 100, 5, 0, t(mix("#7a5b42", "#e0bf93", r())), r, 0.45);
  }
}
function cestaAlto(c: C, l: NomeLuce, x: number, y: number, R: number, seme: number, cosa: readonly string[]): void {
  const t = tono(l);
  const r = dado(seme);
  c.fillStyle = "rgba(62,52,66,.4)";
  c.beginPath();
  c.arc(x + 16, y + 12, R, 0, TAU);
  c.fill();
  for (const [col, k] of [["#7a5732", 1], ["#d3a767", 0.93], ["#4d3826", 0.8]] as const) {
    c.fillStyle = t(col);
    c.beginPath();
    c.arc(x, y, R * k, 0, TAU);
    c.fill();
  }
  for (let i = 0; i < 46; i++) {
    const [a, d] = [r() * TAU, Math.sqrt(r()) * R * 0.7];
    c.fillStyle = t(cosa[(r() * cosa.length) | 0]);
    c.beginPath();
    c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, R * 0.14, R * 0.11, a, 0, TAU);
    c.fill();
  }
}
const BRUNE = ["#5f3320", "#83462a", "#a9653a"] as const;
export const luogo: Luogo = {
  id: "orlo_piombo",
  misura: { w: W, h: H, cx: 1800, cy: 1000, z0: 0.62, zMin: 0.55 },
  terra: () => 1000,
  strati: [
    {
      id: "pianta",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        pianoDiRoccia(c, l, { da: -20, a: W + 20, alto: () => -30, fondo: H + 20, seme: 3601, erba: 0.35, tinta: ["#a89a84", "#ecdfc2"] });
        const B = BANCHI_ALTO;
        vassoio(c, l, B.castagne, 3603, ["#a9502f", "#f0dcae"]);
        vassoio(c, l, B.frutta, 3605, ["#c79a45", "#f3e6c2"]);
        vassoio(c, l, B.pelli, 3607, ["#6d7f63", "#e9dcb6"]);
        vassoio(c, l, B.corde, 3609, ["#5f7f8c", "#e9dfc2"]);
        vassoio(c, l, B.grande, 3611);
        const r = dado(3613);
        for (const [x, y, R] of [[400, 760, 74], [560, 790, 62], [1130, 420, 66], [2540, 420, 70], [3270, 800, 74], [3120, 1250, 60], [420, 1250, 66]] as const) cestaAlto(c, l, x, y, R, 3615 + x, x > 2000 ? ["#c0563a", "#d99a3c", "#8d9b48"] : BRUNE);
        // le castagne cadute, sparse in giro dopo lo scontro
        for (let i = 0; i < 70; i++) {
          const [x, y] = [lerp(1000, 2500, r()), lerp(300, 720, r())];
          c.fillStyle = "rgba(62,52,66,.4)";
          c.beginPath();
          c.ellipse(x + 4, y + 3, 12, 10, 0, 0, TAU);
          c.fill();
          c.fillStyle = tono(l)(BRUNE[i % 3]);
          c.beginPath();
          c.ellipse(x, y, 11, 9, r() * 3, 0, TAU);
          c.fill();
        }
        return k;
      },
    },
  ],
  aria,
};
