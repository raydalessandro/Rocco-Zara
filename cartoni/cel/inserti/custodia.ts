// cartoni/cel/inserti/custodia.ts — la custodia del pegno (ep04 p.17): una scatola di corteccia, bassa e tonda, col
// coperchio legato dietro. Dentro, solo il segno chiaro di dove stava la scaglia del fuoco.
//
// (x, y) è dove poggia, al centro; larga circa 240 a scala 1. `apre` 0…1 alza il coperchio, che gira all'indietro.
// Vista un poco dall'alto (`alto` 0,3: di fianco sulla pietra; 0,62: ci si guarda dentro).

import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, TAU, clamp, dado, lerp } from "../motore/numeri";

export interface DatiCustodia {
  x: number;
  y: number;
  apre?: number;
  alto?: number;
  scala?: number;
}

const CO = { corteccia: "#8a6a4c", scura: "#5b4130", chiara: "#b6946b", dentro: "#5a4333", segno: "#a58a68", ink: "#33241b", laccio: "#c2a670" };

function custodia(pn: Penna, { x, y, apre = 0, alto = 0.3, scala: s = 1 }: DatiCustodia): void {
  const { c } = pn;
  const rx = 120 * s;
  const ry = rx * alto;
  const h = 88 * s * Math.sqrt(1 - alto * alto);
  const yb = y - ry;
  const yt = yb - h;
  const anello = (cy: number, a: number, b: number, k = 1, n = 28): P[] => Array.from({ length: n + 1 }, (_, i) => {
    const q = lerp(a, b, i / n);
    return [x + Math.cos(q) * rx * k, cy + Math.sin(q) * ry * k];
  });
  c.save();
  c.globalCompositeOperation = "multiply";
  c.fillStyle = "rgba(98,82,92,.55)";
  c.beginPath();
  c.ellipse(x - pn.luce.lato * 14 * s, yb + 8 * s, rx * 1.1, ry * 1.12 + 5 * s, 0, 0, TAU);
  c.fill();
  c.restore();
  const k = clamp(apre);
  // il coperchio gira sul bordo di dietro: prima si scorcia, poi si vede da sotto
  const ang = k * 1.95;
  const coperchio = () => {
    const cer = yt - ry; // il cardine
    const giu = Math.cos(ang);
    const su = Math.sin(ang);
    const p = (a: number, z: number): P => {
      const d = (1 + Math.sin(a)) * rx; // quanto è lontano dal cardine
      const prof = d * giu + z * su;
      const alta = d * su - z * giu;
      return [x + Math.cos(a) * rx * 1.05, cer + prof * alto - alta * Math.sqrt(1 - alto * alto)];
    };
    const sp = -13 * s;
    const giro = (z: number) => Array.from({ length: 40 }, (_, i) => p((i / 40) * TAU, z));
    const F = new Forma().gusci([...giro(0), ...giro(sp)].map((e) => [e[0], e[1], 1]));
    const sotto = Math.sin(ang) * Math.sqrt(1 - alto * alto) > Math.cos(ang) * alto;
    pezzo(pn, F, { base: sotto ? CO.chiara : CO.corteccia, ink: CO.ink, luce: [8 * s, -9 * s], deco: (c) => {
      const r = dado(12);
      for (let i = 0; i < 9; i++) {
        const v = lerp(-0.85, 0.85, i / 8);
        const m = Math.sqrt(1 - v * v) * 0.92;
        const su = (u: number): P => {
          const a = Math.atan2(v, u);
          const rr = Math.hypot(u, v);
          const e = p(a, sotto ? 0 : sp);
          const o = p(a + Math.PI, sotto ? 0 : sp);
          return [lerp((e[0] + o[0]) / 2, e[0], rr), lerp((e[1] + o[1]) / 2, e[1], rr)];
        };
        tratto(c, [su(-m), su(-m * 0.2 + r() * 0.2), su(m)], (2.5 + r() * 3) * s, sotto ? "rgba(120,86,56,.45)" : i % 2 ? CO.scura : CO.chiara, [0.2, 0.2]);
      }
    } });
  };
  if (k > 0.45) coperchio();
  // il fianco
  const F = new Forma().poli([...anello(yt, Math.PI, 0), ...anello(yb, 0, Math.PI)]).poli(anello(yt, 0, TAU));
  pezzo(pn, F, {
    base: CO.corteccia,
    ink: CO.ink,
    luce: [20 * s, -6 * s],
    deco: (c) => {
      const r = dado(9);
      for (let i = 0; i < 26; i++) {
        const u = -1 + (i / 25) * 2;
        const px = x + Math.sin(u * 1.5) * rx;
        const g = ry * Math.sqrt(Math.max(0, 1 - ((px - x) / rx) ** 2));
        tratto(c, [[px, yt + g - 4 * s], [px + (r() - 0.5) * 9 * s, (yt + yb) / 2 + g], [px + (r() - 0.5) * 4 * s, yb + g + 3 * s]], (2 + r() * 5) * s, r() < 0.55 ? "rgba(70,48,34,.6)" : "rgba(196,164,122,.55)", [0.3, 0.3]);
      }
      // il laccio che la cinge
      const a = anello(lerp(yt, yb, 0.62), 0, Math.PI);
      tratto(c, a, 11 * s, CO.ink, [1, 1]);
      tratto(c, a, 7.5 * s, CO.laccio, [1, 1]);
    },
  });
  if (k > 0.02) {
    const bocca = new Forma().poli(anello(yt, 0, TAU, 0.9));
    c.save();
    c.clip(bocca.p);
    c.fillStyle = CO.dentro;
    c.fill(bocca.p);
    // la parete di dietro prende luce, il fondo sta più giù
    c.fillStyle = "#78593f";
    c.fill(new Forma().poli(anello(yt, 0, TAU, 0.9)).p);
    c.fillStyle = CO.dentro;
    const giu = h * 0.72;
    c.fill(new Forma().poli(anello(yt + giu * 0.8, 0, TAU, 0.86)).p);
    // il segno di dove stava: una scaglia chiara, che non c'è
    const q = (a: number, b: number): P => [x + (a * 0.93 - b * 0.3) * s, yt + giu * 0.72 + (a * 0.3 + b * 0.95) * alto * s * 1.1];
    c.fillStyle = CO.segno;
    c.globalAlpha = 0.72;
    c.beginPath();
    for (const p of [[-62, 6], [-30, -20], [18, -24], [60, -6], [44, 14], [0, 24], [-36, 20]] as const) c.lineTo(...(q(p[0], p[1]) as [number, number]));
    c.fill();
    c.restore();
    tratto(c, anello(yt, 0, TAU, 0.9), pn.w * 1.1, CO.ink, [1, 1]);
  }
  if (k <= 0.45) coperchio();
}

export const inserto: Inserto<DatiCustodia> = { id: "custodia", disegna: custodia };
