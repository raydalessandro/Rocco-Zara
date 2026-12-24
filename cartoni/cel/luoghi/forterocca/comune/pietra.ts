// La pietra della Conca: muri a blocchi, case strette, torri, lastricati, e i cordoncini coi nodi.
// Grandezze: una tigre è alta circa 480, una porta di casa 330.

import type { NomeLuce } from "../../../motore/contratti";
import { pennino } from "../../../motore/inchiostro";
import { type P, TAU, clamp, curva, dado, lerp, mix, rgba } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import type { Quota } from "../../../attrezzi/mondo/natura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";

type C = CanvasRenderingContext2D;
type Tre = readonly [string, string, string];
/** Ombra, mezza e luce. */
export const PIETRA: Tre = ["#6e6a6a", "#a69d8e", "#e4d9bf"];
/** Le case imbiancate, e quelle di pietra calda. */
export const CALCE: Tre = ["#94908e", "#d2c9b6", "#f8f0da"];
export const OCRA: Tre = ["#7d6650", "#b89a72", "#e9cd9c"];
export const LOSA: Tre = ["#4c5158", "#767a7c", "#a9a89f"];
export const tre = (T: Tre, k: number): string => (k < 0.5 ? mix(T[0], T[1], clamp(k) * 2) : mix(T[1], T[2], clamp(k) * 2 - 1));
export const eNotte = (l: NomeLuce): boolean => l === "notteLuna" || l === "notteTempesta";

export interface Grana {
  /** ombra, mezza, luce della pietra (senza: quella chiara della Conca) */
  tinta?: Tre;
  /** brina sugli orli, 0…1 */
  gelo?: number;
  /** quanto è bagnato in un punto, 0…1 */
  bagnato?(x: number, y: number): number;
}
/** Un blocco solo: gli spigoli smussati, la faccia a pennellate, l'orlo di sopra che prende luce. */
export function blocco(c: C, luce: NomeLuce, q: readonly [P, P, P, P], r: () => number, g: Grana = {}): void {
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  const T = g.tinta ?? PIETRA;
  const [a, b, d, e] = q;
  const w = (b[0] - a[0] + d[0] - e[0]) / 2;
  const h = (e[1] - a[1] + d[1] - b[1]) / 2;
  const cx = (a[0] + b[0] + d[0] + e[0]) / 4;
  const cy = (a[1] + b[1] + d[1] + e[1]) / 4;
  const m = g.bagnato?.(cx, cy) ?? 0;
  const base = 0.42 + r() * 0.24;
  const caldo = r();
  const col = (k: number) => t(mix(mix(tre(T, k), caldo > 0.7 ? "#c49a6c" : caldo < 0.25 ? "#7d8b98" : "#a69d8e", 0.16), "#3f4852", m * 0.55));
  const s = Math.min(w * 0.18, h * 0.18, 30);
  const f = new Path2D();
  const giro = [a, b, d, e];
  for (let i = 0; i < 4; i++) {
    const p = giro[i];
    const prima = giro[(i + 3) % 4];
    const poi = giro[(i + 1) % 4];
    const verso = (z: P): P => {
      const L = Math.hypot(z[0] - p[0], z[1] - p[1]) || 1;
      return [p[0] + ((z[0] - p[0]) / L) * s, p[1] + ((z[1] - p[1]) / L) * s];
    };
    const [x0, y0] = verso(prima);
    const [x1, y1] = verso(poi);
    if (i) f.lineTo(x0, y0);
    else f.moveTo(x0, y0);
    f.quadraticCurveTo(p[0], p[1], x1, y1);
  }
  f.closePath();
  c.fillStyle = col(base - 0.06);
  c.fill(f);
  const grande = Math.min(w, h) > 150;
  const n = grande ? Math.min(420, Math.round((w * h) / 900)) : Math.min(26, Math.round(3 + (w * h) / 620));
  for (let i = 0; i < n; i++) {
    const u = r();
    const v = r();
    const l = grande ? 40 + r() * 70 : Math.min(w * 0.4, 20 + r() * 46);
    const G = grande ? 9 + r() * 13 : Math.min(h * 0.24, 13);
    const x = lerp(lerp(a[0], b[0], u), lerp(e[0], d[0], u), v);
    const y = lerp(lerp(a[1], b[1], u), lerp(e[1], d[1], u), v);
    pennellata(c, clamp(x, a[0] + l * 0.5, d[0] - l * 0.5), clamp(y, cy - h * (grande ? 0.45 : 0.32), cy + h * (grande ? 0.45 : 0.32)), l, G, (r() - 0.5) * 0.5, col(base + (u - 0.5) * 0.26 * lato - (v - 0.5) * 0.36 + (r() - 0.5) * 0.18), r, 0.5);
  }
  c.lineCap = "round";
  c.lineWidth = Math.max(1, Math.min(5, h * 0.07));
  c.globalAlpha = 0.7;
  c.strokeStyle = col(base + 0.34);
  c.beginPath();
  c.moveTo(a[0] + s, a[1] + c.lineWidth * 0.7);
  c.lineTo(b[0] - s, b[1] + c.lineWidth * 0.7);
  c.stroke();
  c.globalAlpha = 0.45;
  c.strokeStyle = t("#4a4648");
  c.beginPath();
  c.moveTo(e[0] + s, e[1] - 1);
  c.lineTo(d[0] - s, d[1] - 1);
  c.stroke();
  c.globalAlpha = 1;
  const gelo = g.gelo ?? 0;
  if (gelo > 0)
    for (let i = 0; i < (w / 13) * gelo; i++) {
      const u = r();
      const v = Math.pow(r(), 2.6) * 0.5;
      pennellata(c, lerp(a[0] + s, b[0] - s, u), lerp(a[1], b[1], u) + v * h, 12 + r() * 22, 3 + r() * 4, (r() - 0.5) * 0.4, mix(t("#f2f6fa"), TAVOLOZZE[luce].foschia.colore, 0.3), r, 0.75 * (1 - v));
    }
}

export interface Muro extends Grana {
  da: number;
  a: number;
  alto: Quota;
  fondo: number;
  /** l'altezza di una fila di pietre */
  corso: number;
  seme: number;
  /** quanto sono irregolari, 0 squadrate … 1 vecchie */
  vecchio?: number;
}
/** Un muro a file di pietre, da `alto` in giù. */
export function muro(c: C, luce: NomeLuce, o: Muro): void {
  const r = dado(o.seme);
  const t = tono(luce);
  const v = o.vecchio ?? 0.5;
  c.save();
  c.beginPath();
  c.moveTo(o.da, o.fondo);
  for (let x = o.da; x < o.a; x += 12) c.lineTo(x, o.alto(x));
  c.lineTo(o.a, o.alto(o.a));
  c.lineTo(o.a, o.fondo);
  c.closePath();
  c.fillStyle = t(o.tinta ? mix(o.tinta[0], "#3a3638", 0.35) : "#5b5552");
  c.fill();
  c.clip();
  let cima = Infinity;
  for (let x = o.da; x <= o.a; x += 24) cima = Math.min(cima, o.alto(x));
  const j = o.corso * 0.09 * (0.4 + v);
  for (let y = o.fondo; y > cima; ) {
    const h = o.corso * (1 - 0.22 * v + r() * 0.44 * v);
    for (let x = o.da - r() * o.corso * 1.5; x < o.a; ) {
      const w = o.corso * (1.15 + r() * 1.5);
      if (y > Math.min(o.alto(x), o.alto(x + w)) - 4) {
        const J = () => (r() - 0.5) * 2 * j;
        const m = o.corso * 0.035 + 0.6;
        blocco(c, luce, [[x + m + J(), y - h + m + J()], [x + w - m + J(), y - h + m + J()], [x + w - m + J(), y - m + J()], [x + m + J(), y - m + J()]], r, o);
      }
      x += w;
    }
    y -= h;
  }
  c.restore();
}

/** Il selciato: lastre in fila, piccole in fondo e larghe verso di noi. `solco`: dove i passi l'hanno consumato. */
export function lastrico(c: C, luce: NomeLuce, o: { da: number; a: number; alto: Quota; fondo: number; seme: number; prima?: number; ultima?: number; solco?(x: number, y: number): number; erba?: string } & Grana): void {
  const r = dado(o.seme);
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  c.save();
  c.beginPath();
  c.moveTo(o.da, o.fondo);
  for (let x = o.da; x <= o.a; x += 14) c.lineTo(x, o.alto(x));
  c.lineTo(o.a, o.fondo);
  c.closePath();
  c.fillStyle = t("#746c61");
  c.fill();
  c.clip();
  const y0 = o.alto((o.da + o.a) / 2);
  const p0 = o.prima ?? 13;
  const p1 = o.ultima ?? 74;
  for (let y = y0 - 30; y < o.fondo; ) {
    const v = clamp((y - y0) / (o.fondo - y0));
    const h = lerp(p0, p1, v);
    for (let x = o.da - r() * 200; x < o.a; ) {
      const w = h * (1.9 + r() * 2.1);
      const X = x + w / 2;
      const Y = y + h / 2 + (o.alto(X) - y0) * (1 - v);
      const k = 0.52 + (r() - 0.5) * 0.26 + 0.1 * Math.sin(X * 0.004 + Y * 0.01) - v * 0.1;
      const s = o.solco?.(X, Y) ?? 0;
      const col = t(mix(mix(tre(o.tinta ?? PIETRA, k), r() < 0.3 ? "#b59a78" : "#8f9498", 0.2), "#f0e4c6", s * 0.34));
      const Q = curva([[-0.48, -0.3], [-0.2, -0.47], [0.25, -0.46], [0.49, -0.22], [0.48, 0.26], [0.2, 0.46], [-0.26, 0.47], [-0.5, 0.2]].map(([a, b]) => [X + (a + (r() - 0.5) * 0.05) * w * 0.97, Y + (b + (r() - 0.5) * 0.08) * h * 0.92]), 3, true);
      const f = new Path2D();
      Q.forEach((p, i) => (i ? f.lineTo(p[0], p[1]) : f.moveTo(p[0], p[1])));
      f.closePath();
      c.fillStyle = col;
      c.fill(f);
      for (let i = 0; i < 2 + h / 14; i++) pennellata(c, X + (r() - 0.5) * w * 0.5, Y + (r() - 0.5) * h * 0.5, w * 0.42, h * 0.2, (r() - 0.5) * 0.14, mix(col, r() < 0.55 ? t("#efe3c8") : t("#6d6a6c"), 0.12 + r() * 0.24), r, 0.5);
      c.globalAlpha = 0.5;
      c.strokeStyle = mix(col, t("#fff2d2"), 0.5);
      c.lineWidth = 0.8 + h * 0.03;
      c.beginPath();
      c.moveTo(X - w * 0.34, Y - h * 0.4);
      c.lineTo(X + w * (0.3 + 0.08 * lato), Y - h * 0.4);
      c.stroke();
      c.globalAlpha = 1;
      if ((o.gelo ?? 0) > 0 && r() < 0.8)
        for (let i = 0; i < 3 * o.gelo!; i++) pennellata(c, X + (r() - 0.5) * w * 0.7, Y - h * 0.3 + r() * h * 0.3, w * 0.3, h * 0.1, 0, t("#eef3f8"), r, 0.5);
      if (o.erba && r() < 0.16 * (1 - s)) pennellata(c, X + w * 0.5, Y, h * 0.7, 3 + h * 0.06, 1.3 + r() * 0.5, t(o.erba), r, 0.7);
      x += w;
    }
    y += h;
  }
  c.restore();
}

/** Un tetto di lastre di pietra, visto dalla gronda: file che si sormontano. */
export function tetto(c: C, luce: NomeLuce, o: { x: number; y: number; w: number; h: number; cima: number; seme: number; gelo?: number }): void {
  const r = dado(o.seme);
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  const file = Math.max(3, Math.round(o.h / Math.max(7, o.w * 0.045)));
  const f = new Path2D();
  f.moveTo(o.x - o.w / 2, o.y);
  f.lineTo(o.x - o.cima / 2, o.y - o.h);
  f.lineTo(o.x + o.cima / 2, o.y - o.h);
  f.lineTo(o.x + o.w / 2, o.y);
  f.closePath();
  c.fillStyle = t(LOSA[0]);
  c.fill(f);
  for (let i = file - 1; i >= 0; i--) {
    const v = i / file;
    const y = o.y - v * o.h;
    const h = (o.h / file) * 1.25;
    const L = lerp(o.w, o.cima, v);
    for (let x = o.x - L / 2; x < o.x + L / 2 - 1; ) {
      const w = Math.min(o.w * (0.05 + r() * 0.06), o.x + L / 2 - x);
      const col = t(mix(tre(LOSA, 0.4 + r() * 0.34 + ((x - o.x) / o.w) * 0.3 * lato + v * 0.12), r() < 0.2 ? "#a08a5e" : "#8a8f92", 0.14));
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x + 0.6, y - h);
      c.lineTo(x + w - 0.6, y - h);
      c.lineTo(x + w - 0.6, y - r() * h * 0.12);
      c.lineTo(x + 0.6, y - r() * h * 0.12);
      c.fill();
      c.fillStyle = t("#33373d");
      c.globalAlpha = 0.5;
      c.fillRect(x, y - h * 0.09, w, h * 0.12);
      c.globalAlpha = 1;
      if ((o.gelo ?? 0) > 0) {
        c.globalAlpha = o.gelo! * (0.5 + 0.4 * r());
        c.fillStyle = t("#eef3f8");
        c.fillRect(x + 1, y - h * 0.95, w - 2, h * 0.5);
        c.globalAlpha = 1;
      }
      x += w;
    }
  }
}

/** Una finestra: il buco nel muro, l'architrave, e di notte (se `accesa`) il lume dentro. */
export function finestra(c: C, luce: NomeLuce, x: number, y: number, w: number, h: number, accesa: boolean, r: () => number): void {
  const t = tono(luce);
  c.fillStyle = t("#c9bda4");
  c.fillRect(x - w * 0.68, y - h * 0.62, w * 1.36, h * 1.24);
  c.fillStyle = t("#31302f");
  c.fillRect(x - w / 2, y - h / 2, w, h);
  if (accesa) {
    const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    g.addColorStop(0, "#e39a4e");
    g.addColorStop(1, "#ffd890");
    c.fillStyle = g;
    c.fillRect(x - w / 2, y - h / 2, w, h);
  }
  c.fillStyle = t("#6b5443");
  c.fillRect(x - w * 0.05, y - h / 2, w * 0.1, h);
  if (!accesa) {
    // le ante di legno, aperte
    for (const d of [-1, 1]) {
      c.fillStyle = t(mix("#7c5f48", "#a4835f", r() * 0.6));
      c.fillRect(x + d * w * 0.72 - w * 0.2, y - h * 0.54, w * 0.4, h * 1.08);
    }
  }
}

export interface Casa {
  x: number;
  /** la terra */
  y: number;
  w: number;
  h: number;
  seme: number;
  porta?: boolean;
  /** i cordoncini coi nodi alla porta */
  nodi?: boolean;
  gelo?: number;
  tinta?: Tre;
  /** quante file di finestre */
  piani?: number;
}
/** Dove sta la porta di una casa: serve a chi ci mette la camera. */
export const portaDi = (o: Casa) => ({ x: o.x - o.w * 0.24, y: o.y, w: Math.min(190, o.w * 0.3), h: Math.min(330, o.h * 0.6) });
export function casa(c: C, luce: NomeLuce, o: Casa): void {
  const r = dado(o.seme);
  const t = tono(luce);
  const notte = eNotte(luce);
  const cima = o.y - o.h;
  // un'ombra dal lato lontano dal sole, che la stacca dalle altre
  c.fillStyle = "rgba(44,44,54,.28)";
  c.fillRect(o.x - o.w / 2 - o.w * 0.03, cima, o.w * 1.06, o.h);
  muro(c, luce, { da: o.x - o.w / 2, a: o.x + o.w / 2, alto: () => cima, fondo: o.y, corso: clamp(o.w * 0.085, 7, 46), seme: o.seme, vecchio: 0.7, tinta: o.tinta, gelo: (o.gelo ?? 0) * 0.5 });
  tetto(c, luce, { x: o.x, y: cima + o.w * 0.03, w: o.w * 1.16, h: o.w * (0.26 + 0.1 * r()), cima: o.w * (0.72 + 0.2 * r()), seme: o.seme + 1, gelo: o.gelo });
  c.fillStyle = "rgba(38,38,48,.38)";
  c.fillRect(o.x - o.w / 2, cima + o.w * 0.03, o.w, o.w * 0.05);
  const piani = o.piani ?? Math.max(1, Math.round(o.h / (o.w * 0.62)));
  const D = portaDi(o);
  for (let i = 0; i < piani; i++) {
    const y = cima + o.w * 0.24 + (i * (o.h - o.w * 0.3)) / piani;
    for (const u of [-0.24, 0.22]) {
      if (o.porta && y + o.w * 0.1 > D.y - D.h - 20 && u < 0) continue;
      finestra(c, luce, o.x + (u + (r() - 0.5) * 0.06) * o.w, y, o.w * 0.12, o.w * 0.17, notte && r() < 0.45, r);
    }
  }
  if (o.porta) {
    c.fillStyle = t("#cfc3a8");
    c.fillRect(D.x - D.w * 0.66, D.y - D.h * 1.1, D.w * 1.32, D.h * 1.1);
    c.fillStyle = t("#5f4937");
    c.fillRect(D.x - D.w / 2, D.y - D.h, D.w, D.h);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) pennellata(c, D.x + ((i + 0.5) / 5 - 0.5) * D.w, D.y - D.h * (0.1 + r() * 0.8), D.h * 0.3, D.w * 0.1, Math.PI / 2, t(mix("#5a4433", "#a07d59", r())), r, 0.6);
    c.fillStyle = "rgba(30,26,30,.4)";
    c.fillRect(D.x - D.w / 2, D.y - D.h, D.w, D.h * 0.05);
    if (o.nodi) cordoncino(c, luce, D.x + D.w * 0.34, D.y - D.h * 0.52, D.h * 0.3, o.seme + 5);
  }
}

/** Un cordoncino appeso, coi suoi nodi: una parola data per ognuno. */
export function cordoncino(c: C, luce: NomeLuce, x: number, y: number, l: number, seme: number, piega = 0): void {
  const r = dado(seme);
  const t = tono(luce);
  const col = ["#b0633f", "#d1a558", "#6f8390", "#e0d2b0"][(r() * 4) | 0];
  const g = Math.max(1.6, l * 0.055);
  const Q = curva([[x, y], [x + l * 0.05 + piega * 0.3, y + l * 0.4], [x - l * 0.03 + piega, y + l]], 8);
  c.fillStyle = t(mix(col, "#3b2e2a", 0.35));
  c.fill(pennino(Q, g * 1.3, [0.9, 0.7])!);
  c.fillStyle = t(col);
  c.fill(pennino(Q.map((p) => [p[0] - g * 0.15, p[1]]), g * 0.7, [0.9, 0.7])!);
  const n = 3 + ((r() * 3) | 0);
  for (let i = 0; i < n; i++) {
    const p = Q[Math.round(((i + 0.7) / (n + 0.4)) * (Q.length - 1))];
    for (const [k, w, dx] of [["#3b2e2a", 1.5, 0], [col, 1.2, -0.12], ["#fff0cc", 0.45, -0.35]] as const) {
      c.fillStyle = k === col ? t(col) : rgba(t(k), k === "#fff0cc" ? 0.6 : 1);
      c.beginPath();
      c.ellipse(p[0] + dx * g, p[1] + dx * g, g * w, g * w * 0.85, 0, 0, TAU);
      c.fill();
    }
  }
}

/** Una torre quadrata, coi merli o col tetto; in cima la cella delle vedette. */
export function torre(c: C, luce: NomeLuce, o: { x: number; y: number; w: number; h: number; seme: number; campana?: boolean; gelo?: number }): void {
  const t = tono(luce);
  const r = dado(o.seme);
  const cima = o.y - o.h;
  muro(c, luce, { da: o.x - o.w / 2, a: o.x + o.w / 2, alto: () => cima, fondo: o.y, corso: clamp(o.w * 0.12, 6, 54), seme: o.seme, vecchio: 0.4, gelo: (o.gelo ?? 0) * 0.5 });
  // il lato in ombra
  const { lato } = TAVOLOZZE[luce];
  const g = c.createLinearGradient(o.x - (o.w / 2) * lato, 0, o.x + (o.w / 2) * lato, 0);
  g.addColorStop(0, "rgba(48,50,66,.5)");
  g.addColorStop(0.6, "rgba(48,50,66,0)");
  c.fillStyle = g;
  c.fillRect(o.x - o.w / 2, cima, o.w, o.h);
  // la cella: due archi, e dentro il buio
  const cy = cima + o.w * 0.62;
  for (const d of [-0.22, 0.22]) {
    c.fillStyle = t("#d8ccb0");
    c.beginPath();
    c.roundRect(o.x + d * o.w - o.w * 0.17, cy - o.w * 0.36, o.w * 0.34, o.w * 0.58, [o.w * 0.17, o.w * 0.17, 0, 0]);
    c.fill();
    c.fillStyle = t("#2e2f36");
    c.beginPath();
    c.roundRect(o.x + d * o.w - o.w * 0.12, cy - o.w * 0.3, o.w * 0.24, o.w * 0.52, [o.w * 0.12, o.w * 0.12, 0, 0]);
    c.fill();
  }
  if (o.campana) {
    c.fillStyle = t("#a8803e");
    c.beginPath();
    c.ellipse(o.x - 0.22 * o.w, cy - o.w * 0.02, o.w * 0.07, o.w * 0.1, 0, Math.PI, TAU);
    c.fill();
  }
  muro(c, luce, { da: o.x - o.w * 0.56, a: o.x + o.w * 0.56, alto: () => cima - o.w * 0.06, fondo: cima + o.w * 0.08, corso: clamp(o.w * 0.09, 5, 30), seme: o.seme + 3, vecchio: 0.2 });
  tetto(c, luce, { x: o.x, y: cima - o.w * 0.04, w: o.w * 1.24, h: o.w * (0.5 + 0.1 * r()), cima: o.w * 0.12, seme: o.seme + 5, gelo: o.gelo });
}
