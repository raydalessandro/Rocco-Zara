// I carichi della carovana: sacchi, balle legate, corde da lavoro (ep09-ep11).

import type { NomeLuce } from "../../../motore/contratti";
import { type P, curva, dado, lerp, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { cesta, rotolo } from "../../forterocca/comune/banchi";

type C = CanvasRenderingContext2D;
const TELE = ["#b99a6c", "#a78c70", "#c9b184", "#8f8468"] as const;
/** Un sacco pieno, legato in cima. `x` in mezzo, `y` a terra. */
export function sacco(c: C, l: NomeLuce, x: number, y: number, w: number, h: number, seme: number, col: string = TELE[seme % 4], gelo = 0): void {
  const t = tono(l);
  const { lato } = TAVOLOZZE[l];
  const r = dado(seme);
  const s = (r() - 0.5) * w * 0.12;
  const Q: P[] = [[x - w * 0.46, y], [x - w * 0.52, y - h * 0.3], [x - w * 0.42, y - h * 0.68], [x - w * 0.12 + s, y - h * 0.86], [x + w * 0.14 + s, y - h * 0.86], [x + w * 0.44, y - h * 0.66], [x + w * 0.52, y - h * 0.28], [x + w * 0.46, y]];
  const f = new Path2D();
  curva(Q, 6).forEach((p, i) => (i ? f.lineTo(p[0], p[1]) : f.moveTo(p[0], p[1])));
  f.closePath();
  c.fillStyle = "rgba(44,38,42,.34)";
  c.beginPath();
  c.ellipse(x - lato * w * 0.08, y + 2, w * 0.6, h * 0.07, 0, 0, 7);
  c.fill();
  c.fillStyle = t(col);
  c.fill(f);
  c.save();
  c.clip(f);
  for (let i = 0; i < 70; i++) {
    const [u, v] = [r(), r()];
    const k = 0.5 + (u - 0.5) * 0.8 * lato - (v - 0.35) * 0.6 + (r() - 0.5) * 0.25;
    pennellata(c, x + (u - 0.5) * w, y - h * (1 - v), h * 0.3, w * 0.07, Math.PI / 2 + (u - 0.5) * 0.9, t(mix(mix(col, "#4b3d3a", 0.45), mix(col, "#fff3d2", 0.45), k)), r, 0.5);
  }
  for (let i = 0; i < 46 * gelo; i++) pennellata(c, x + (r() - 0.5) * w * 0.9, y - h * (0.55 + r() * 0.36), w * 0.24, 8, (r() - 0.5) * 0.5, t("#eaf0f7"), r, 0.7);
  c.restore();
  // il ciuffo e lo spago
  for (let i = 0; i < 9; i++) pennellata(c, x + s + (i - 4) * w * 0.028, y - h * 0.94, h * 0.18, w * 0.04, Math.PI / 2 + (i - 4) * 0.12, t(mix(mix(col, "#4b3d3a", 0.3), mix(col, "#fff3d2", 0.4), r())), r, 0.8);
  c.strokeStyle = t("#5d4934");
  c.lineWidth = Math.max(3, w * 0.03);
  c.beginPath();
  c.moveTo(x + s - w * 0.14, y - h * 0.86);
  c.quadraticCurveTo(x + s, y - h * 0.83, x + s + w * 0.14, y - h * 0.86);
  c.stroke();
}
/** Una balla squadrata, con due giri di corda. */
export function balla(c: C, l: NomeLuce, x: number, y: number, w: number, h: number, seme: number, col = "#a88f6b", gelo = 0): void {
  const t = tono(l);
  const { lato } = TAVOLOZZE[l];
  const r = dado(seme);
  c.fillStyle = "rgba(44,38,42,.34)";
  c.fillRect(x - w * 0.54, y - 4, w * 1.08, 14);
  c.fillStyle = t(col);
  c.beginPath();
  c.roundRect(x - w / 2, y - h, w, h, [h * 0.16, h * 0.16, 6, 6]);
  c.fill();
  c.save();
  c.clip();
  for (let i = 0; i < (w * h) / 420; i++) {
    const [u, v] = [r(), r()];
    pennellata(c, x + (u - 0.5) * w, y - h * (1 - v), 60, 10, (r() - 0.5) * 0.12, t(mix(mix(col, "#453a3a", 0.42), mix(col, "#fff3d2", 0.4), 0.52 + (u - 0.5) * 0.4 * lato - (v - 0.3) * 0.55 + (r() - 0.5) * 0.25)), r, 0.5);
  }
  for (let i = 0; i < (w / 8) * gelo; i++) pennellata(c, x + (r() - 0.5) * w, y - h * (0.8 + r() * 0.2), 50, 8, 0, t("#eaf0f7"), r, 0.7);
  c.restore();
  for (const u of [-0.26, 0.24]) {
    c.fillStyle = t("#5f4a35");
    c.fillRect(x + u * w - 6, y - h, 12, h);
    c.fillStyle = t("#c4a271");
    c.fillRect(x + u * w - 4, y - h, 5, h);
  }
}
/** Un carico intero, poggiato a terra. "corde": il terzo carico, quello dove sparisce il Cordone. */
export function carico(c: C, l: NomeLuce, o: { x: number; y: number; che: "sacchi" | "balle" | "corde"; seme: number; s?: number; gelo?: number }): void {
  const s = o.s ?? 1;
  const g = o.gelo ?? 0;
  const { x, y } = o;
  if (o.che === "sacchi") {
    for (const [dx, dy, w, h] of [[-120, -14, 190, 230], [90, -20, 200, 250], [-30, -150, 180, 190], [-190, 6, 170, 190], [180, 8, 180, 200], [0, 14, 190, 180]]) sacco(c, l, x + dx * s, y + dy * s, w * s, h * s, o.seme + dx + 400, undefined, g);
  } else if (o.che === "balle") {
    balla(c, l, x - 110 * s, y - 6, 250 * s, 160 * s, o.seme, "#a88f6b", g);
    balla(c, l, x + 150 * s, y, 230 * s, 150 * s, o.seme + 1, "#93806f", g);
    balla(c, l, x + 10 * s, y - 154 * s, 240 * s, 140 * s, o.seme + 2, "#b59a72", g);
    sacco(c, l, x + 292 * s, y + 10 * s, 150 * s, 170 * s, o.seme + 3, undefined, g);
  } else {
    const r = dado(o.seme);
    cesta(c, l, x - 210 * s, y + 4, 190 * s, o.seme, ["#c9a873", "#a88657", "#e0c592"]);
    cesta(c, l, x + 230 * s, y + 6, 200 * s, o.seme + 1, ["#c9a873", "#a88657", "#e0c592"]);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3 - (j > 1 ? 1 : 0); i++) rotolo(c, l, x + lerp(-130, 130, (i + (j > 1 ? 0.5 : 0)) / 2) * s + (r() - 0.5) * 14, y - j * 46 * s, 170 * s, o.seme + 7 + j * 5 + i);
  }
}
