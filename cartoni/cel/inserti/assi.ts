// cartoni/cel/inserti/assi.ts — il fondo della barca di Brénta, da vicino: assi bagnate viste dall'alto (ep02 p.11-13, p.16).
//
// Una tavola tutta sua, larga 3000×1800, come «pietra»: si mette nel piano «dietro» e
// copre il luogo; la camera ci va sopra. Dipinta una volta; si muove solo il dondolio della luce.

import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { contesto, tela } from "../motore/inchiostro";
import { TAU, dado, lerp, mix } from "../motore/numeri";
import { pennellata } from "../motore/pittura";

export interface DatiAssi {
  /** il centro della tavola, nel mondo del luogo */
  x: number;
  y: number;
  /** quanto è bagnata, 0…1: le gocce di Brénta, che non finisce mai d'asciugare */
  gocce?: number;
  /** la barca dondola: quanto si muove la luce sul legno, 0…1 */
  dondola?: number;
}

const W = 3000;
const H = 1800;
const ALTE = 236;

const fondo = (() => {
  let fatto: HTMLCanvasElement | null = null;
  return () => {
    if (fatto) return fatto;
    fatto = tela(W, H);
    const c = contesto(fatto);
    const r = dado(1701);
    c.fillStyle = "#3a2c22";
    c.fillRect(0, 0, W, H);
    for (let y = -60, n = 0; y < H; y += ALTE, n++) {
      const tinta = r();
      const y1 = y + ALTE - 12;
      c.save();
      c.beginPath();
      c.moveTo(0, y + 4);
      for (let x = 0; x <= W; x += 100) c.lineTo(x, y + 4 + Math.sin(x * 0.004 + n) * 3);
      for (let x = W; x >= 0; x -= 100) c.lineTo(x, y1 + Math.sin(x * 0.005 + n * 2) * 3);
      c.closePath();
      c.fillStyle = mix("#93775a", "#a98b69", tinta);
      c.fill();
      c.clip();
      // la vena: lunga, e gira attorno ai nodi del legno
      const nodi = Array.from({ length: 2 }, () => [r() * W, lerp(y + 60, y1 - 60, r())]);
      const piega = (x: number, q: number) => nodi.reduce((d, [a, b]) => d + ((q - b) / 60) * 34 * Math.exp(-(((x - a) / 150) ** 2) - ((q - b) / 70) ** 2), 0);
      for (let i = 0; i < 620; i++) {
        const x = r() * W;
        const q = lerp(y, y1, r());
        const p = piega(x, q);
        pennellata(c, x, q + p, 130 + r() * 260, 5 + r() * 10, (piega(x + 40, q) - p) / 40, mix("#6d553f", "#cfb18a", r()), r, 0.3);
      }
      for (let i = 0; i < 26; i++) {
        const q = lerp(y, y1, r());
        c.strokeStyle = "rgba(74,52,38,.5)";
        c.lineWidth = 2 + r() * 2;
        c.beginPath();
        const da = r() * W;
        for (let x = da; x < da + 500 + r() * 900; x += 24) c.lineTo(x, q + piega(x, q) + Math.sin(x * 0.006 + i) * 3);
        c.stroke();
      }
      for (const [a, b] of nodi)
        for (let k = 5; k > 0; k--) {
          c.fillStyle = mix("#4e392a", "#8a6a4c", (5 - k) % 2 ? 0.75 : 0.2);
          c.beginPath();
          c.ellipse(a, b, k * 8, k * 5.4, 0.1, 0, TAU);
          c.fill();
        }
      // la luce sul bordo alto, il buio su quello basso
      c.fillStyle = "rgba(246,226,186,.38)";
      c.fillRect(0, y, W, 11);
      const g = c.createLinearGradient(0, y1 - 46, 0, y1);
      g.addColorStop(0, "rgba(54,36,28,0)");
      g.addColorStop(1, "rgba(54,36,28,.5)");
      c.fillStyle = g;
      c.fillRect(0, y1 - 46, W, 50);
      c.restore();
      // le caviglie di legno che tengono l'asse
      for (const x of [420, 1480, 2560]) {
        const a = x + (n % 2) * 90;
        c.fillStyle = "rgba(50,34,26,.55)";
        c.beginPath();
        c.arc(a + 3, y + ALTE / 2 + 5, 17, 0, TAU);
        c.fill();
        c.fillStyle = "#b99a74";
        c.beginPath();
        c.arc(a, y + ALTE / 2, 14, 0, TAU);
        c.fill();
        c.strokeStyle = "#4b382b";
        c.lineWidth = 3.4;
        c.stroke();
      }
    }
    return fatto;
  };
})();

function assi(pn: Penna, { x, y, gocce = 0.6, dondola = 1 }: DatiAssi, f: Fotogramma): void {
  const { c } = pn;
  c.save();
  c.translate(x - W / 2, y - H / 2);
  c.drawImage(fondo(), 0, 0);
  // il riflesso dell'acqua sul legno, che va e viene piano
  const t = f.mondo;
  const g = c.createLinearGradient(0, 0, W, H * 0.5);
  const u = 0.5 + 0.12 * dondola * Math.sin(t * 0.8);
  g.addColorStop(0, "rgba(255,240,206,0)");
  g.addColorStop(u, "rgba(255,240,206,.2)");
  g.addColorStop(1, "rgba(255,240,206,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  const r = dado(1709);
  for (let i = 0; i < 90 * gocce; i++) {
    const a = r() * W;
    const b = r() * H;
    const q = 5 + r() * r() * 17;
    c.fillStyle = "rgba(58,42,34,.42)";
    c.beginPath();
    c.ellipse(a, b, q * 1.15, q * 0.86, 0, 0, TAU);
    c.fill();
    c.fillStyle = "rgba(255,248,228,.8)";
    c.beginPath();
    c.ellipse(a - q * 0.35, b - q * 0.3, q * 0.3, q * 0.18, -0.4, 0, TAU);
    c.fill();
  }
  c.restore();
}

export const inserto: Inserto<DatiAssi> = { id: "assi", disegna: assi };
