// La roccia del valico: grigia e fredda, a strati, con la neve ferma su ogni cengia. Vale di
// fronte e vista da sopra: basta la sagoma.

import type { NomeLuce } from "../../../motore/contratti";
import { type P, clamp, curva, dado, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";

export function roccia(c: CanvasRenderingContext2D, l: NomeLuce, o: { sagoma: readonly P[]; seme: number; neve?: number }): void {
  const t = tono(l);
  const { lato } = TAVOLOZZE[l];
  const r = dado(o.seme);
  const Q = curva([...o.sagoma], 4, true);
  const f = new Path2D();
  Q.forEach((q) => f.lineTo(q[0], q[1]));
  f.closePath();
  const [x0, x1] = [Math.min(...Q.map((q) => q[0])), Math.max(...Q.map((q) => q[0]))];
  const [y0, y1] = [Math.min(...Q.map((q) => q[1])), Math.max(...Q.map((q) => q[1]))];
  const [w, h] = [x1 - x0, y1 - y0];
  c.save();
  c.fillStyle = t("#77787f");
  c.fill(f);
  c.clip(f);
  // piani di pietra: spigoli quasi verticali, la luce da una parte
  const spigolo = (x: number, y: number) => Math.sin(x * 0.011 + Math.sin(y * 0.0045 + o.seme) * 1.7) + 0.6 * Math.sin(x * 0.027 - y * 0.006);
  for (let i = 0; i < (w * h) / 520; i++) {
    const [x, y] = [x0 + r() * w, y0 + r() * h];
    const k = 0.46 + spigolo(x, y) * 0.22 + lato * ((x - x0) / w - 0.5) * 0.45 + (r() - 0.5) * 0.24;
    pennellata(c, x, y, 70 + r() * 80, 19, 1.25 + 0.3 * Math.sin(y * 0.01) + (r() - 0.5) * 0.4, t(k < 0.5 ? mix("#4c4f5b", "#85868c", clamp(k * 2)) : mix("#85868c", "#d9d5cc", clamp(k * 2 - 1))), r, 0.5);
  }
  // le cenge: corte, sparse, e la neve che ci si è fermata sopra
  for (let i = 0; i < (w * h) / 15000; i++) {
    const [x, y] = [x0 + r() * w, y0 + (0.05 + 0.92 * r()) * h];
    const L = 60 + r() * r() * 260;
    const a = (r() - 0.45) * 0.7;
    const spessa = 6 + r() * 12;
    for (let u = 0; u < 1; u += 24 / L) {
      const [px, py] = [x + (u - 0.5) * L, y + (u - 0.5) * L * Math.tan(a) + Math.sin(u * 7 + i) * 6];
      const g = spessa * Math.sin(Math.PI * (0.1 + 0.8 * u));
      pennellata(c, px, py + g * 0.8, 46, 5, a, t("#454856"), r, 0.5);
      if (r() < (o.neve ?? 1)) pennellata(c, px, py - r() * g * 0.6, 52, g, a, t(mix("#d3deeb", "#ffffff", r())), r, 0.8);
    }
  }
  // la neve in cima
  for (let i = 1; i < Q.length; i++) {
    const [a, b] = [Q[i - 1], Q[i]];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const su = (b[0] - a[0]) / (L || 1);
    if (Math.abs(su) < 0.55 || Math.min(a[1], b[1]) > y0 + h * 0.5) continue;
    for (let j = 0; j < L / 5; j++) {
      const u = r();
      pennellata(c, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 6 + r() * r() * 70, 70, 16, Math.atan2(b[1] - a[1], b[0] - a[0]) * (su > 0 ? 1 : 0), t(mix("#d3deeb", "#ffffff", r())), r, 0.8);
    }
  }
  c.restore();
}
