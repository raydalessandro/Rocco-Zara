// Dall'alto: i tetti bianchi, le strade che si stringono tutte sul mercato grande, e a ogni canto
// l'ombra lunga di un mastino (ep11 s02). `meteo.piena` 0→1: le ombre prendono posto, una dopo l'altra.

import type { Fotogramma, Luogo, NomeLuce, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { type P, clamp, curva, dado, liscio, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { GRIGIA, gelata, selciato } from "../anguicorte/comune/citta";

const W = 4600;
const H = 2400;
/** Il mercato grande: la bocca dell'imbuto. */
export const BOCCA = { x: 3420, y: 1200, w: 560, h: 620 } as const;
/** Le strade: raggi dal mercato; più lontano, più larghe. */
const RAGGI = [-0.86, -0.56, -0.28, 0, 0.28, 0.56, 0.86];
const polo = (d: number, a: number): P => [BOCCA.x - d * Math.cos(a), BOCCA.y + d * Math.sin(a)];
/** I canti dove stanno i mastini, dal più lontano al più vicino. */
export const CANTI: readonly P[] = [polo(2560, -0.56), polo(2500, 0.28), polo(2100, 0), polo(1960, 0.56), polo(1880, -0.28), polo(1480, 0.28), polo(1380, -0.56), polo(1240, 0), polo(820, 0.56), polo(760, -0.28), polo(520, 0.02)];

const SAGOMA: readonly P[] = [[0, -0.3], [0.3, -0.3], [0.58, -0.2], [0.74, -0.2], [0.88, -0.17], [1, -0.2], [0.96, -0.04], [0.92, 0.1], [0.85, 0.3], [0.77, 0.29], [0.73, 0.1], [0.5, 0.14], [0.2, 0.18], [0.02, 0.3]];

function tetto(c: CanvasRenderingContext2D, l: NomeLuce, Q: readonly P[], seme: number): void {
  const t = tono(l);
  const r = dado(seme);
  const p = (dx: number, dy: number) => {
    const f = new Path2D();
    Q.forEach((q) => f.lineTo(q[0] + dx, q[1] + dy));
    f.closePath();
    return f;
  };
  c.fillStyle = "rgba(38,42,64,.34)";
  c.fill(p(46, 30));
  c.fillStyle = t(GRIGIA[0]);
  c.fill(p(0, 26));
  const f = p(0, 0);
  const bianco = gelata(l) > 0;
  const col = mix(bianco ? "#dfe8f1" : "#b9b6ad", bianco ? "#c9d5e2" : "#8f8e90", r());
  c.fillStyle = t(col);
  c.fill(f);
  c.save();
  c.clip(f);
  const [x0, x1] = [Math.min(...Q.map((q) => q[0])), Math.max(...Q.map((q) => q[0]))];
  const [y0, y1] = [Math.min(...Q.map((q) => q[1])), Math.max(...Q.map((q) => q[1]))];
  for (let i = 0; i < ((x1 - x0) * (y1 - y0)) / 700; i++) pennellata(c, x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 80, 14, 0.1, t(mix(col, r() < 0.6 ? "#ffffff" : "#8d99ad", 0.3 * r())), r, 0.5);
  c.strokeStyle = t(bianco ? "#ffffff" : "#d6d3ca");
  c.lineWidth = 16;
  c.stroke(f);
  // un camino, una botola
  const [mx, my] = [Q.reduce((s, q) => s + q[0], 0) / 4, Q.reduce((s, q) => s + q[1], 0) / 4];
  c.fillStyle = "rgba(38,42,64,.3)";
  c.fillRect(mx + 12, my + 8, 60, 34);
  c.fillStyle = t(GRIGIA[1]);
  c.fillRect(mx, my, 42, 34);
  c.restore();
}
export const luogo: Luogo = {
  id: "anguicorte_alto",
  misura: { w: W, h: H, cx: 2300, cy: 1200, z0: 0.56, zMin: 0.45 },
  terra: () => BOCCA.y,
  strati: [
    {
      id: "pianta",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        selciato(c, l, { da: -20, a: W + 20, alto: () => -20, fondo: H + 20, seme: 6901, prima: 34, ultima: 34, gelo: gelata(l) * 0.5 });
        const r = dado(6903);
        for (let i = 0; i < RAGGI.length - 1; i++) {
          for (let d = 430; d < 3700; ) {
            const L = 260 + r() * 150 + d * 0.05;
            const g = (x: number) => (26 + x * 0.034) / x;
            const [a0, a1] = [RAGGI[i], RAGGI[i + 1]];
            const [d0, d1] = [d, d + L];
            // vicino al mercato una casa per isolato, lontano due
            const n = d > 1500 ? 2 : 1;
            for (let j = 0; j < n; j++) {
              const b0 = a0 + ((a1 - a0) * j) / n;
              const b1 = a0 + ((a1 - a0) * (j + 1)) / n;
              const s0 = j ? 0.004 : 1;
              const s1 = j < n - 1 ? 0.004 : 1;
              const q = (x: number, b: number, s: number, segno: 1 | -1) => polo(x, b + segno * (s === 1 ? g(x) : 0.004));
              tetto(c, l, [q(d0, b0, s0, 1), q(d1, b0, s0, 1), q(d1, b1, s1, -1), q(d0, b1, s1, -1)], 6905 + i * 97 + d * 0.3 + j);
            }
            d += L + (r() < 0.45 ? 96 : 14);
          }
        }
        // la parte di là del mercato, e le mura
        for (let y = -60; y < H; y += 330) for (const [x, w] of [[3800, 330], [4170, 380]]) if (Math.abs(y + 150 - BOCCA.y) > 130) tetto(c, l, [[x, y], [x + w, y], [x + w, y + 296], [x, y + 296]], 6907 + y + x);
        for (const y of [-40, 250, 1750, 2060]) tetto(c, l, [[3090, y], [3720, y], [3720, y + 270], [3090, y + 270]], 6909 + y);
        return k;
      },
      vivo({ c }: Penna, f: Fotogramma) {
        const k = clamp(f.meteo.piena ?? 0) * CANTI.length;
        // ombre basse del mattino: lunghe, tutte dalla stessa parte
        c.save();
        c.fillStyle = "#2c3350";
        CANTI.forEach(([x, y], i) => {
          const u = liscio(clamp(k - i));
          if (u <= 0) return;
          c.globalAlpha = 0.62 * u;
          c.save();
          c.translate(x - (1 - u) * 60, y);
          c.rotate(0.28);
          // l'ombra: la sagoma di un cane seduto, stesa sulla pietra
          c.beginPath();
          curva([...SAGOMA], 4, true).forEach((q) => c.lineTo(q[0] * 270, q[1] * 270));
          c.fill();
          // e lui, da sopra: schiena, testa, orecchie
          c.globalAlpha = u;
          for (const [dx, dy, a, b, col] of [[0, 0, 27, 44, "#4d4750"], [-3, -4, 18, 34, "#7c7276"], [3, 40, 22, 20, "#5b535a"], [2, 38, 15, 13, "#857a7c"], [3, 58, 9, 11, "#5b535a"], [-18, 34, 8, 8, "#3f3a44"], [22, 34, 8, 8, "#3f3a44"]] as const) {
            c.fillStyle = tono(f.fondale)(col);
            c.beginPath();
            c.ellipse(dx, dy, a, b, 0, 0, 7);
            c.fill();
          }
          c.fillStyle = "#2c3350";
          c.restore();
        });
        c.restore();
      },
    },
  ],
  aria,
};
