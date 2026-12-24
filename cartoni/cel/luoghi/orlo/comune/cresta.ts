// La cresta dell'Orlo: roccia piatta e chiara, erba corta tra le fessure, il ciglio che dà sul vuoto.

import type { NomeLuce } from "../../../motore/contratti";
import { pennino } from "../../../motore/inchiostro";
import { clamp, curva, dado, lerp, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import type { Quota } from "../../../attrezzi/mondo/natura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";

type C = CanvasRenderingContext2D;
export interface Roccia {
  da: number;
  a: number;
  alto: Quota;
  fondo: number;
  seme: number;
  /** quanta erba nelle fessure, 0…1 */
  erba?: number;
  /** ombra e sole */
  tinta?: readonly [string, string];
  gelo?: number;
}
/** Il piano di roccia: fessure storte, licheni, ciuffi. */
export function pianoDiRoccia(c: C, luce: NomeLuce, o: Roccia): void {
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  const r = dado(o.seme);
  const [ombra, sole] = o.tinta ?? ["#8d8478", "#e2d6bb"];
  c.save();
  c.beginPath();
  c.moveTo(o.da, o.fondo);
  for (let x = o.da; x <= o.a; x += 14) c.lineTo(x, o.alto(x));
  c.lineTo(o.a, o.fondo);
  c.closePath();
  c.fillStyle = t(mix(ombra, sole, 0.4));
  c.fill();
  c.clip();
  const y0 = o.alto((o.da + o.a) / 2);
  const area = (o.a - o.da) * (o.fondo - y0);
  for (let i = 0; i < area / 620; i++) {
    const x = lerp(o.da, o.a, r());
    const v = r();
    const y = lerp(o.alto(x), o.fondo, v);
    const m = Math.sin(x * 0.0031 + y * 0.012) + Math.sin(x * 0.0083 - y * 0.021) * 0.6;
    const k = clamp(0.55 + m * 0.2 + (r() - 0.5) * 0.34 - v * 0.26 + ((x - o.da) / (o.a - o.da) - 0.5) * 0.2 * lato);
    const licheni = Math.sin(x * 0.011 + 2) + Math.sin(y * 0.05 - x * 0.006) > 1.35;
    pennellata(c, x, y, 60 + r() * 100, 7 + v * 16, (r() - 0.5) * 0.18, t(licheni ? mix("#97945f", "#c9bf7c", r()) : mix(ombra, sole, k)), r, 0.46);
  }
  for (let i = 0; i < area / 56000; i++) {
    const v = Math.pow(r(), 0.8);
    const x = lerp(o.da, o.a, r());
    const y = lerp(o.alto(x) + 14, o.fondo, v);
    const L = 120 + v * 420;
    const a = r() < 0.7 ? (r() - 0.5) * 0.3 : 0.5 + r() * 0.5;
    const Q = curva(Array.from({ length: 6 }, (_, j) => [x + (j / 5 - 0.5) * L * Math.cos(a) + (r() - 0.5) * 20, y + (j / 5 - 0.5) * L * Math.sin(a) * 0.35 + (r() - 0.5) * 12 * (0.4 + v)]), 5);
    for (const [col, w, dy, al] of [["#5f564e", 3 + v * 9, 0, 0.55], ["#fff2d4", 2 + v * 4, 3 + v * 4, 0.5]] as const) {
      c.globalAlpha = al;
      c.fillStyle = t(col);
      const f = pennino(Q.map(([x0, y1]) => [x0, y1 + dy]), w);
      if (f) c.fill(f);
    }
    c.globalAlpha = 1;
    if (r() < (o.erba ?? 0.5))
      for (let j = 0; j < 26; j++) {
        const p = Q[(r() * Q.length) | 0];
        const h = 10 + v * 26;
        pennellata(c, p[0] + (r() - 0.5) * 26, p[1] - h * 0.3, h, 3 + v * 3, Math.PI / 2 + (r() - 0.5) * 0.9, t(mix("#5f7440", "#b5b161", r())), r, 0.75);
      }
  }
  // l'orlo in luce, dove la roccia finisce
  c.strokeStyle = t("#fdf1d2");
  c.globalAlpha = 0.3;
  c.lineWidth = 6;
  c.beginPath();
  for (let x = o.da; x <= o.a; x += 14) c.lineTo(x, o.alto(x) + 3);
  c.stroke();
  c.globalAlpha = 1;
  for (let i = 0; i < (area / 5200) * (o.gelo ?? 0); i++) pennellata(c, lerp(o.da, o.a, r()), lerp(y0, o.fondo, r()), 80 + r() * 90, 8, 0, t("#f2f7fa"), r, 0.35);
  c.restore();
}
