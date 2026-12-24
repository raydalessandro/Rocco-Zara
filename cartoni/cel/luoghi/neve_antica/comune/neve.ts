// La neve: quella a terra, dipinta, e quella che cade, piano.

import type { Fotogramma, NomeLuce, Penna } from "../../../motore/contratti";
import { TAU, clamp, dado, lerp, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import type { Quota } from "../../../attrezzi/mondo/natura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { tempoAria } from "../../../attrezzi/mondo/vento";

type C = CanvasRenderingContext2D;
export function neve(c: C, luce: NomeLuce, o: { da: number; a: number; alto: Quota; fondo: number; seme: number }): void {
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  const r = dado(o.seme);
  c.save();
  c.beginPath();
  c.moveTo(o.da, o.fondo);
  for (let x = o.da; x <= o.a; x += 14) c.lineTo(x, o.alto(x));
  c.lineTo(o.a, o.fondo);
  c.closePath();
  c.fillStyle = t("#dbe5ef");
  c.fill();
  c.clip();
  const y0 = o.alto((o.da + o.a) / 2);
  for (let i = 0; i < ((o.a - o.da) * (o.fondo - y0)) / 900; i++) {
    const x = lerp(o.da, o.a, r());
    const v = r();
    const y = lerp(o.alto(x), o.fondo, v);
    // le gobbe: morbide, lunghe
    const m = Math.sin(x * 0.0036 + y * 0.013) + Math.sin(x * 0.0011 - y * 0.021) * 0.8;
    const k = clamp(0.56 + m * 0.24 * lato + (r() - 0.5) * 0.2 - v * 0.14);
    pennellata(c, x, y, 110 + r() * 170, 10 + v * 16, (r() - 0.5) * 0.12 + 0.04 * m, t(mix("#a9bbd4", "#ffffff", k)), r, 0.42);
  }
  c.strokeStyle = t("#ffffff");
  c.globalAlpha = 0.5;
  c.lineWidth = 6;
  c.beginPath();
  for (let x = o.da; x <= o.a; x += 14) c.lineTo(x, o.alto(x) + 3);
  c.stroke();
  c.restore();
}
/** I fiocchi: due profondità, larghi e lenti. Nel mondo dello strato che li chiama. */
export function fiocchi({ c }: Penna, f: Fotogramma, o: { w: number; h: number; n: number; seme: number; grandi: number; forza?: number }): void {
  const t = tempoAria(f);
  const r = dado(o.seme);
  c.save();
  c.fillStyle = mix("#ffffff", TAVOLOZZE[f.fondale].riflesso, 0.3);
  for (let i = 0; i < o.n; i++) {
    const v = 60 + r() * 60;
    const fase = r() * TAU;
    const x0 = r() * (o.w + 400);
    const y = (((r() * o.h + t * v * o.grandi * 0.5) % o.h) + o.h) % o.h;
    const x = (((x0 + t * f.meteo.vento * f.meteo.verso * 160 + Math.sin(t * 0.7 + fase) * 34) % (o.w + 400)) + o.w + 400) % (o.w + 400) - 200;
    c.globalAlpha = (o.forza ?? 0.8) * (0.5 + 0.5 * r());
    c.beginPath();
    c.arc(x, y, o.grandi * (0.6 + r() * 0.8), 0, TAU);
    c.fill();
  }
  c.restore();
}
