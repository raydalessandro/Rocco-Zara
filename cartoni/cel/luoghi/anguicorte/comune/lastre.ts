// La pietra di Anguicorte da vicino: la faccia di una lastra (macchie, puntini, orli sbeccati: mai
// righe lunghe, che sembrano legno) e il selciato visto dall'alto, a lastre grandi e disuguali.

import type { NomeLuce } from "../../../motore/contratti";
import { type P, TAU, clamp, dado, lerp, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { tono } from "../../../attrezzi/mondo/tavolozza";

type C = CanvasRenderingContext2D;
type Tre = readonly [string, string, string];
export interface Faccia {
  x: number;
  y: number;
  w: number;
  h: number;
  /** quanto gli orli sono mossi e gli angoli consumati, 0…1 */
  usura: number;
  /** ombra, mezza, luce */
  tinta: Tre;
  /** il chiaro di partenza, 0…1 */
  chiaro: number;
  /** quanto i passi l'hanno lisciata in un punto, 0…1 */
  liscio?(x: number, y: number): number;
}
const tre = (T: Tre, k: number) => (k < 0.5 ? mix(T[0], T[1], clamp(k) * 2) : mix(T[1], T[2], clamp(k) * 2 - 1));

/** Una lastra sola: `x`,`y` è l'angolo in alto a sinistra. Rende il suo contorno. */
export function lastra(c: C, l: NomeLuce, o: Faccia, r: () => number): Path2D {
  const { x, y, w, h, usura, tinta: T } = o;
  const t = tono(l);
  const lato = Math.min(w, h);
  // l'orlo: quasi dritto, mosso di poco, con gli angoli mangiati
  const orlo: P[] = [];
  const s = lato * (0.02 + 0.09 * usura);
  const m = lato * 0.018 * usura;
  const giro: readonly P[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  giro.forEach((a, i) => {
    const b = giro[(i + 1) % 4];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const [sa, sb] = [s * (0.4 + r() * 1.2), s * (0.4 + r() * 1.2)];
    const n = Math.max(3, Math.round(L / 46));
    for (let j = 0; j <= n; j++) {
      const d = lerp(sa, L - sb, j / n);
      const dentro = r() * m * 2 + (r() < 0.07 * usura ? lato * 0.04 : 0);
      orlo.push([a[0] + ux * d - uy * dentro, a[1] + uy * d + ux * dentro]);
    }
  });
  const f = new Path2D();
  const n = orlo.length;
  const mezzo = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const via = mezzo(orlo[n - 1], orlo[0]);
  f.moveTo(via[0], via[1]);
  orlo.forEach((p, i) => {
    const q = mezzo(p, orlo[(i + 1) % n]);
    f.quadraticCurveTo(p[0], p[1], q[0], q[1]);
  });
  f.closePath();
  c.save();
  c.fillStyle = t(tre(T, o.chiaro));
  c.fill(f);
  c.clip(f);
  // macchie larghe e tonde, in ogni verso
  const quante = Math.min(420, Math.round((w * h) / 620) + 8);
  for (let i = 0; i < quante; i++) {
    const [px, py] = [x + r() * w, y + r() * h];
    const L = o.liscio?.(px, py) ?? 0;
    const v = (px - x) / w + (py - y) / h - 1;
    const g = clamp(lato * 0.13, 5, 40) * (0.6 + r() * 0.8);
    pennellata(c, px, py, g * 1.7, g, r() * Math.PI, t(tre(T, o.chiaro + L * 0.22 - v * 0.09 + (r() - 0.5) * 0.32)), r, 0.32);
  }
  // la grana: puntini scuri e chiari
  const grani = Math.min(700, Math.round((w * h) / 170));
  for (let i = 0; i < grani; i++) {
    c.globalAlpha = 0.16 + r() * 0.24;
    c.fillStyle = t(r() < 0.6 ? T[0] : T[2]);
    c.beginPath();
    const q = 1 + r() * 2.2;
    c.ellipse(x + r() * w, y + r() * h, q * 1.3, q, r() * 3, 0, TAU);
    c.fill();
  }
  // lo spessore: la luce prende l'orlo in alto a sinistra, l'ombra quello di fronte
  const g = clamp(lato * 0.035, 1.5, 9);
  c.lineWidth = g * 2;
  for (const [d, col, al] of [[-g * 0.9, "#38363f", 0.42], [g * 0.9, tre(T, 1), 0.6]] as const) {
    c.save();
    c.translate(d, d);
    c.globalAlpha = al;
    c.strokeStyle = t(col);
    // solo dal lato giusto: l'orlo spostato esce dal ritaglio dall'altra parte
    c.stroke(f);
    c.restore();
  }
  c.restore();
  return f;
}

export interface Lastricato {
  w: number;
  h: number;
  seme: number;
  tinta: Tre;
  gelo: number;
  /** le altezze delle file, da `y0` in giù */
  y0: number;
  file: readonly number[];
  /** lastre che devono stare intere in un posto: fila, da x, a x */
  ferme: readonly (readonly [number, number, number])[];
  liscio(x: number, y: number): number;
}
/** Il selciato visto dall'alto: file dritte, ma lastre tutte diverse, consumate dove si passa. */
export function lastricato(c: C, l: NomeLuce, o: Lastricato): void {
  const t = tono(l);
  // il gelo ha un dado suo: con e senza brina le lastre sono le stesse
  const [r, rg] = [dado(o.seme), dado(o.seme + 7)];
  c.fillStyle = t(mix(o.tinta[0], "#33323b", 0.62));
  c.fillRect(0, 0, o.w, o.h);
  for (let i = 0; i < (o.w * o.h) / 2600; i++) pennellata(c, r() * o.w, r() * o.h, 26, 12, r() * 3, t(mix("#3a3942", "#6a645e", r())), r, 0.4);
  const pezzo = (x0: number, x1: number, y: number, h: number, ferma: boolean) => {
    const [w, G] = [x1 - x0, 2.5 + h * 0.012 + r() * 2];
    const L = o.liscio(x0 + w / 2, y + h / 2);
    lastra(c, l, { x: x0 + G, y: y + G, w: w - 2 * G, h: h - 2 * G, usura: 0.55 + r() * 0.45, tinta: o.tinta, chiaro: ferma ? 0.5 + L * 0.1 : 0.38 + r() * 0.2 + L * 0.12, liscio: o.liscio }, r);
    // la brina: a chiazze, più fitta sugli orli e nei giunti
    const n = (w * h * o.gelo) / 900;
    for (let i = 0; i < n; i++) {
      const [u, v] = [rg(), rg()];
      const lungo = rg() < 0.62;
      const [px, py] = lungo ? (rg() < 0.5 ? [x0 + u * w, y + v ** 3 * h * 0.3] : [x0 + v ** 3 * w * 0.3, y + u * h]) : [x0 + u * w, y + v * h];
      const q = 4 + rg() * 11;
      const giro = rg() * 3;
      if (rg() < o.liscio(px, py) * 0.7) continue;
      c.fillStyle = t("#eef4fa");
      for (const [k, al] of [[1, 0.12], [0.62, 0.16], [0.3, 0.24]] as const) {
        c.globalAlpha = al * (lungo ? 1 : 0.6);
        c.beginPath();
        c.ellipse(px, py, q * 1.6 * k, q * k, giro, 0, TAU);
        c.fill();
      }
      c.globalAlpha = 1;
    }
  };
  let y = o.y0;
  o.file.forEach((h, j) => {
    const ferme = o.ferme.filter((q) => q[0] === j);
    const tratti: [number, number, boolean][] = [];
    let x = -160 * r() - 20;
    const riempi = (fine: number) => {
      while (x < fine) {
        let w = h * (0.85 + r() * 1.15);
        if (fine - x - w < h * 0.7) w = fine - x;
        tratti.push([x, x + w, false]);
        x += w;
      }
    };
    for (const [, a, b] of ferme) {
      riempi(a);
      tratti.push([a, b, true]);
      x = b;
    }
    riempi(o.w + 60);
    for (const [a, b, ferma] of tratti) {
      if (!ferma && h > 170 && r() < (h > 220 ? 0.9 : 0.3)) {
        const k = h * (0.42 + r() * 0.16);
        pezzo(a, b, y, k, false);
        pezzo(a, b, y + k, h - k, false);
      } else pezzo(a, b, y, h, ferma);
    }
    y += h;
  });
}
