// La Via del tributo: terra battuta e sassi, con i due solchi dei carri.

import type { NomeLuce } from "../../../motore/contratti";
import { TAU, clamp, dado, lerp, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import type { Verdi } from "../../../attrezzi/mondo/prateria";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";

/** L'erba di montagna, corta. */
export const VERDI_CONCA: Verdi = { ombra: "#5f7046", sole: "#a3a758", fondo: "#4d5f3a", secco: "#c0a65e", punta: "#e2da98" };

export interface Sterrato {
  da: number;
  a: number;
  alto: number;
  fondo: number;
  seme: number;
  /** brina, o neve pestata */
  gelo?: number;
}
export function sterrato(c: CanvasRenderingContext2D, luce: NomeLuce, o: Sterrato): void {
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  const r = dado(o.seme);
  const H = o.fondo - o.alto;
  const orlo = (x: number, s: number) => Math.sin(x * 0.011 + s) * 9 + Math.sin(x * 0.031 + s * 2) * 5;
  c.fillStyle = t("#a08b6c");
  c.beginPath();
  c.moveTo(o.da, o.alto + orlo(o.da, 0));
  for (let x = o.da; x <= o.a; x += 16) c.lineTo(x, o.alto + orlo(x, 0));
  for (let x = o.a; x >= o.da; x -= 16) c.lineTo(x, o.fondo + orlo(x, 4));
  c.fill();
  const solco = (v: number) => Math.max(Math.exp(-(((v - 0.3) / 0.07) ** 2)), Math.exp(-(((v - 0.72) / 0.09) ** 2)));
  for (let i = 0; i < ((o.a - o.da) * H) / 340; i++) {
    const x = lerp(o.da, o.a, r());
    const v = r();
    const m = Math.sin(x * 0.0047 + v * 5) * 0.5 + Math.sin(x * 0.013 - v * 9) * 0.3;
    const col = mix(mix("#8f7a5f", "#d0b98f", clamp(0.5 + m * 0.4 + (r() - 0.5) * 0.4)), "#6f5e4d", solco(v) * 0.55);
    pennellata(c, x, lerp(o.alto, o.fondo, v), 60 + r() * 110, 7 + v * 13, (r() - 0.5) * 0.07, t(col), r, 0.5);
  }
  for (let i = 0; i < ((o.a - o.da) * H) / 5200; i++) {
    const x = lerp(o.da, o.a, r());
    const v = r();
    const y = lerp(o.alto + 8, o.fondo - 8, v);
    const R = (3 + v * 9) * (0.5 + r() * r() * 1.8);
    c.fillStyle = "rgba(52,46,44,.4)";
    c.beginPath();
    c.ellipse(x - 2 * lato, y + R * 0.3, R * 1.1, R * 0.6, 0, 0, TAU);
    c.fill();
    c.fillStyle = t(mix("#8e8a82", "#c9bda0", r()));
    c.beginPath();
    c.ellipse(x, y, R, R * 0.6, 0, 0, TAU);
    c.fill();
    c.fillStyle = t("#ece0c4");
    c.beginPath();
    c.ellipse(x + R * 0.16 * lato, y - R * 0.18, R * 0.6, R * 0.28, 0, 0, TAU);
    c.fill();
  }
  for (let i = 0; i < ((o.a - o.da) * H * (o.gelo ?? 0)) / 900; i++) pennellata(c, lerp(o.da, o.a, r()), lerp(o.alto, o.fondo, r()), 40 + r() * 70, 5 + r() * 6, 0, t("#eef3f8"), r, 0.42);
}
