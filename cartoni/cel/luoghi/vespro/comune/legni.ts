// Le cose di legno e di canna del lago: palafitte, passerelle, moli, barche in secco, reti, la tana.
// Grandezze: una tigre è alta circa 480; `s` rimpicciolisce per gli strati lontani.

import type { Fotogramma, NomeLuce, Penna } from "../../../motore/contratti";
import { pennino } from "../../../motore/inchiostro";
import { type P, TAU, clamp, curva, dado, lerp, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { tempoAria } from "../../../attrezzi/mondo/vento";

type C = CanvasRenderingContext2D;
const LEGNO = ["#3f342e", "#7a6452", "#c0a585"] as const;
const PAGLIA = ["#5e4630", "#a07c4b", "#e2bd78"] as const;
const tre = (T: readonly [string, string, string], k: number) => (k < 0.5 ? mix(T[0], T[1], clamp(k) * 2) : mix(T[1], T[2], clamp(k) * 2 - 1));

/** Un palo tondo, in luce da un lato. */
export function palo(c: C, luce: NomeLuce, x: number, y0: number, y1: number, g: number, r: () => number, storto = 0): void {
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  c.lineCap = "butt";
  for (const [dx, k, w] of [[0, 0.16, 1], [0.12, 0.45, 0.6], [0.26, 0.85, 0.24]]) {
    c.strokeStyle = t(tre(LEGNO, k + (r() - 0.5) * 0.1));
    c.lineWidth = g * w;
    c.beginPath();
    c.moveTo(x + storto + dx * g * lato, y0);
    c.lineTo(x + dx * g * lato, y1);
    c.stroke();
  }
  // la testa del palo, tagliata
  c.fillStyle = t("#cdb594");
  c.beginPath();
  c.ellipse(x + storto, y0, g * 0.5, g * 0.17, 0, 0, TAU);
  c.fill();
  // il piede bagnato
  c.globalAlpha = 0.45;
  c.fillStyle = t("#2c2c2c");
  c.fillRect(x - g / 2, y1 - g * 1.2, g, g * 1.2);
  c.globalAlpha = 1;
}
/** Una trave tra due punti. */
export function trave(c: C, luce: NomeLuce, a: P, b: P, g: number, k: number, r: () => number): void {
  const t = tono(luce);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.round(L / (g * 6)));
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
  c.strokeStyle = t(tre(LEGNO, k * 0.6));
  c.lineCap = "butt";
  c.lineWidth = g;
  c.beginPath();
  c.moveTo(a[0], a[1]);
  c.lineTo(b[0], b[1]);
  c.stroke();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    pennellata(c, lerp(a[0], b[0], u), lerp(a[1], b[1], u) - g * 0.14, (L / n) * 0.9, g * 0.5, an, t(tre(LEGNO, k + (r() - 0.4) * 0.3)), r, 0.6);
  }
}

export interface Passerella {
  da: number;
  a: number;
  /** il piano (l'orlo davanti delle assi) e l'acqua */
  y: number;
  acqua: number;
  seme: number;
  s?: number;
  /** quanto piano si vede da sopra */
  fondo?: number;
  /** il parapetto, dietro a chi cammina */
  parapetto?: boolean;
  /** ogni quanto c'è un palo */
  passo?: number;
  /** di quanto il piano sta più giù in x (`assiVive`): la stessa funzione va nella `terra` del luogo */
  giu?: (x: number) => number;
}
/** Assi vere, non tirate col righello: cedono un poco tra un palo e l'altro, e nessuna sta alla quota della vicina. Da 0 a una decina di px. */
export function assiVive(da: number, a: number, passo: number, seme: number, k = 7): (x: number) => number {
  const n = Math.max(1, Math.round((a - da) / passo));
  return (x) => {
    const u = clamp((x - da) / (a - da)) * n;
    return k * (Math.sin(Math.PI * u) ** 2 + 0.22 * (1 + Math.sin(x * 0.047 + seme) * Math.sin(x * 0.0193 + seme * 1.7)));
  };
}
/** Una passerella su pali: le assi viste un po' da sopra. */
export function passerella(c: C, luce: NomeLuce, o: Passerella): void {
  const s = o.s ?? 1;
  const t = tono(luce);
  const r = dado(o.seme);
  const largo = o.fondo ?? 70 * s;
  const passo = o.passo ?? 300 * s;
  const n = Math.max(1, Math.round((o.a - o.da) / passo));
  const px = (i: number) => lerp(o.da + 24 * s, o.a - 24 * s, i / n);
  const Y0 = o.y - largo;
  const giu = o.giu ?? (() => 0);
  // i pali di dietro, in ombra sotto il piano
  for (let i = 0; i <= n; i++) palo(c, luce, px(i) + 26 * s, o.y - 4, o.acqua - 16 * s, 19 * s, r);
  c.fillStyle = t("#332c2a");
  c.globalAlpha = 0.5;
  c.fillRect(o.da, o.y, o.a - o.da, 26 * s);
  c.globalAlpha = 1;
  if (o.parapetto) {
    for (let i = 0; i <= n; i++) palo(c, luce, px(i) + 10 * s, Y0 - 128 * s, Y0 + 6, 15 * s, r, (r() - 0.5) * 6 * s);
    for (const h of [104, 56])
      for (let i = 0; i < n; i++) trave(c, luce, [px(i) + 4 * s, Y0 - h * s + (r() - 0.5) * 6 * s], [px(i + 1) + 16 * s, Y0 - h * s + (r() - 0.5) * 6 * s], 9 * s, 0.6, r);
  }
  // le assi, una per una: messe di traverso, un po' diverse
  const asse = 44 * s;
  for (let x = o.da; x < o.a; ) {
    const w = asse * (0.75 + r() * 0.5);
    const k = 0.5 + r() * 0.34;
    const x1 = Math.min(o.a, x + w);
    const sb = (r() - 0.5) * 5 * s + giu((x + x1) / 2);
    c.fillStyle = t(tre(LEGNO, k));
    c.beginPath();
    c.moveTo(x + 5 * s, Y0 + sb);
    c.lineTo(x1 + 5 * s, Y0 + sb);
    c.lineTo(x1, o.y + sb);
    c.lineTo(x, o.y + sb);
    c.fill();
    for (let i = 0; i < 4; i++) pennellata(c, lerp(x, x1, 0.2 + 0.6 * r()) + 2 * s, lerp(Y0, o.y, r()) + giu((x + x1) / 2), largo * 0.6, w * 0.22, Math.PI / 2 + 0.05, t(tre(LEGNO, k + (r() - 0.45) * 0.35)), r, 0.5);
    // la testa dell'asse e la fessura
    c.fillStyle = t(tre(LEGNO, k * 0.5));
    c.fillRect(x, o.y + sb, x1 - x, 13 * s);
    c.fillStyle = t("#2f2826");
    c.globalAlpha = 0.6;
    c.beginPath();
    c.moveTo(x1 + 4 * s, Y0 + sb);
    c.lineTo(x1 + 5.6 * s, Y0 + sb);
    c.lineTo(x1 + 1 * s, o.y + 12 * s);
    c.lineTo(x1 - 2 * s, o.y + 12 * s);
    c.fill();
    c.globalAlpha = 1;
    x = x1;
  }
  // la trave davanti e i pali, che salgono un po' oltre il piano
  trave(c, luce, [o.da, o.y + 22 * s], [o.a, o.y + 22 * s], 15 * s, 0.38, r);
  for (let i = 0; i <= n; i++) palo(c, luce, px(i), o.y - 6 * s, o.acqua, 26 * s, r);
}

export interface Palafitta {
  x: number;
  acqua: number;
  /** larghezza delle pareti; tutto il resto viene da qui (vicino: 900) */
  w: number;
  seme: number;
  /** quanto sta sopra l'acqua, in frazione di `w` */
  alta?: number;
  portico?: 1 | -1 | 0;
}
/** Una casa di legno e canna su pali, col tetto di paglia che scende basso. */
export function palafitta(c: C, luce: NomeLuce, o: Palafitta): void {
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  const r = dado(o.seme);
  const { x, w } = o;
  const s = w / 900;
  const piano = o.acqua - w * (o.alta ?? 0.2);
  const hp = w * 0.36;
  const gronda = piano - hp;
  const colmo = gronda - w * (0.38 + r() * 0.2);
  const p = o.portico ?? (r() < 0.5 ? 1 : -1);
  const sx = x - w * (0.5 + (p < 0 ? 0.24 : 0.05));
  const dx = x + w * (0.5 + (p > 0 ? 0.24 : 0.05));
  // pali
  const np = 7;
  for (let i = 0; i < np; i++) palo(c, luce, lerp(sx + 40 * s, dx - 10 * s, i / (np - 1)), piano, o.acqua - 22 * s, 20 * s, r);
  c.fillStyle = t("#2a2524");
  c.globalAlpha = 0.55;
  c.fillRect(sx, piano, dx - sx, 40 * s);
  c.globalAlpha = 1;
  // la parete: tavole e stuoie
  c.fillStyle = t("#77624f");
  c.fillRect(x - w / 2, gronda - 30 * s, w, hp + 30 * s);
  const nt = 26;
  for (let i = 0; i < nt; i++) {
    const u = (i + 0.5) / nt;
    const k = 0.3 + 0.3 * clamp(0.5 + (u - 0.5) * lato) + (r() - 0.5) * 0.24;
    for (let j = 0; j < 4; j++) pennellata(c, x + (u - 0.5) * w, gronda + hp * (0.12 + 0.25 * j), hp * 0.34, (w / nt) * 0.8, Math.PI / 2, t(tre(["#54443a", "#94795d", "#d2b48a"], k)), r, 0.62);
  }
  // l'ombra della gronda sulla parete
  const g = c.createLinearGradient(0, gronda, 0, gronda + hp * 0.7);
  g.addColorStop(0, "rgba(34,30,44,.62)");
  g.addColorStop(1, "rgba(34,30,44,0)");
  c.fillStyle = g;
  c.fillRect(x - w / 2, gronda - 20 * s, w, hp);
  // porta e finestra: buio, con lo stipite
  const buchi: [number, number, number, number][] = [[x - p * w * 0.12, gronda + hp * 0.2, w * 0.17, hp * 0.8], [x + p * w * 0.22, gronda + hp * 0.3, w * 0.13, hp * 0.32], [x - p * w * 0.36, gronda + hp * 0.3, w * 0.11, hp * 0.32]];
  for (const [bx, by, bw, bh] of buchi) {
    c.fillStyle = t("#2b2426");
    c.fillRect(bx - bw / 2, by, bw, bh);
    trave(c, luce, [bx - bw / 2 - 6 * s, by], [bx + bw / 2 + 6 * s, by], 13 * s, 0.6, r);
    for (const d of [-1, 1]) trave(c, luce, [bx + (d * bw) / 2, by], [bx + (d * bw) / 2, by + bh], 11 * s, d === lato ? 0.4 : 0.66, r);
  }
  // il piano col parapetto e il portico
  trave(c, luce, [sx - 14 * s, piano + 8 * s], [dx + 14 * s, piano + 8 * s], 24 * s, 0.62, r);
  const nr = 9;
  for (let i = 0; i <= nr; i++) palo(c, luce, lerp(sx, dx, i / nr), piano - w * 0.11, piano, 10 * s, r);
  for (const h of [0.1, 0.055]) trave(c, luce, [sx - 8 * s, piano - w * h], [dx + 8 * s, piano - w * h], 9 * s, 0.7, r);
  const est = p > 0 ? dx : sx;
  palo(c, luce, est, gronda - 4 * s, piano, 15 * s, r);
  // il tetto: due falde, la gronda che pende
  const gx0 = sx - 44 * s;
  const gx1 = dx + 44 * s;
  const cx0 = lerp(gx0, x, 0.42 + r() * 0.2);
  const cx1 = lerp(gx1, x, 0.42 + r() * 0.2);
  const tetto = new Path2D();
  tetto.moveTo(gx0, gronda + 14 * s);
  tetto.quadraticCurveTo(lerp(gx0, cx0, 0.6), lerp(gronda, colmo, 0.42), cx0, colmo);
  tetto.lineTo(cx1, colmo + 6 * s);
  tetto.quadraticCurveTo(lerp(gx1, cx1, 0.6), lerp(gronda, colmo, 0.42), gx1, gronda + 14 * s);
  tetto.closePath();
  c.fillStyle = t(PAGLIA[1]);
  c.fill(tetto);
  c.save();
  c.clip(tetto);
  const nf = Math.round(clamp(900 * Math.pow(s, 0.6), 260, 1400));
  for (let i = 0; i < nf; i++) {
    const v = r();
    const u = r();
    const L = lerp(cx0, gx0, Math.pow(v, 1.15));
    const R = lerp(cx1, gx1, Math.pow(v, 1.15));
    const qx = lerp(L, R, u);
    const qy = lerp(colmo, gronda + 14 * s, v);
    // i corsi della paglia, uno sull'altro: sotto ogni bordo c'è ombra
    const corso = (v * 5 + Math.sin(u * 9) * 0.06) % 1;
    const k = 0.42 + (u - 0.5) * 0.5 * lato + (corso - 0.5) * 0.3 + (r() - 0.5) * 0.3;
    pennellata(c, qx, qy, 78 * s, 11 * s, Math.PI / 2 - (u - 0.5) * 1.15 * (0.4 + v * 0.6), t(tre(PAGLIA, clamp(k))), r, 0.66);
  }
  c.restore();
  // la frangia
  for (let i = 0; i < 150; i++) {
    const u = r();
    const qx = lerp(gx0, gx1, u);
    c.fillStyle = t(tre(PAGLIA, 0.2 + r() * 0.5 + (u - 0.5) * 0.3 * lato));
    c.fill(pennino([[qx, gronda + 4 * s], [qx + (r() - 0.5) * 8 * s, gronda + (22 + r() * 22) * s]], 7 * s, [1, 0.2])!);
  }
  // il colmo, con le pertiche incrociate
  trave(c, luce, [cx0 - 18 * s, colmo], [cx1 + 18 * s, colmo + 6 * s], 20 * s, 0.7, r);
  for (let i = 0; i < 5; i++) {
    const qx = lerp(cx0, cx1, (i + 0.5) / 5);
    for (const d of [-1, 1]) trave(c, luce, [qx - d * 16 * s, colmo + 30 * s], [qx + d * 13 * s, colmo - 20 * s], 7 * s, 0.6, r);
  }
}

/** Una barca tirata in secco, di fianco. `l` = lunghezza, `ang` = quanto pende. */
export function barcaInSecco(c: C, luce: NomeLuce, o: { x: number; y: number; l: number; seme: number; ang?: number; verso?: 1 | -1 }): void {
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  const r = dado(o.seme);
  const { l } = o;
  const h = l * 0.17;
  c.save();
  c.translate(o.x, o.y);
  // l'ombra per terra
  c.save();
  c.scale(l * 0.56, 24 + l * 0.02);
  const og = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  og.addColorStop(0, "rgba(40,38,40,.55)");
  og.addColorStop(1, "rgba(40,38,40,0)");
  c.fillStyle = og;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
  c.rotate(o.ang ?? 0);
  c.scale(o.verso ?? 1, 1);
  const luceX = lato * (o.verso ?? 1);
  const orlo = (u: number) => -h - h * 0.62 * Math.pow(Math.abs(u), 2.4) - (u > 0 ? h * 0.35 * Math.pow(u, 5) : 0);
  const chiglia = (u: number) => -h * 0.95 * Math.pow(Math.abs(u), 3.4);
  // il dentro, visto un po' da sopra
  c.fillStyle = t("#40352f");
  c.beginPath();
  for (let i = 0; i <= 30; i++) c.lineTo(lerp(-l / 2, l / 2, i / 30), orlo(i / 15 - 1) - h * 0.2 * (1 - Math.pow(i / 15 - 1, 2)));
  for (let i = 30; i >= 0; i--) c.lineTo(lerp(-l / 2, l / 2, i / 30), orlo(i / 15 - 1) + 4);
  c.fill();
  for (const u of [-0.45, 0.02, 0.48]) trave(c, luce, [(u * l) / 2 - l * 0.03, orlo(u) - h * 0.1], [(u * l) / 2 + l * 0.03, orlo(u) - h * 0.04], h * 0.1, 0.6, r);
  const scafo = new Path2D();
  for (let i = 0; i <= 40; i++) scafo.lineTo(lerp(-l / 2, l / 2, i / 40), orlo(i / 20 - 1));
  for (let i = 40; i >= 0; i--) scafo.lineTo(lerp(-l * 0.47, l * 0.46, i / 40), chiglia(i / 20 - 1));
  scafo.closePath();
  c.fillStyle = t(LEGNO[1]);
  c.fill(scafo);
  c.save();
  c.clip(scafo);
  // i corsi del fasciame
  const corsi = 5;
  for (let j = 0; j < corsi; j++)
    for (let i = 0; i < 46; i++) {
      const u = r() * 2 - 1;
      const v = (j + r()) / corsi;
      const y = lerp(orlo(u), chiglia(u), v);
      const k = 0.62 - v * 0.42 + u * 0.16 * luceX + ((v * corsi) % 1 > 0.8 ? -0.25 : 0) + (r() - 0.5) * 0.18;
      const pen = lerp(orlo(u + 0.03) - orlo(u - 0.03), chiglia(u + 0.03) - chiglia(u - 0.03), v) / (l * 0.03);
      pennellata(c, (u * l) / 2, y, l * 0.1, h * 0.12, Math.atan(pen), t(tre(LEGNO, clamp(k))), r, 0.6);
    }
  c.strokeStyle = t("#352b27");
  c.globalAlpha = 0.55;
  c.lineWidth = Math.max(1.4, h * 0.02);
  for (let j = 1; j < corsi; j++) {
    c.beginPath();
    for (let i = 0; i <= 40; i++) c.lineTo(lerp(-l / 2, l / 2, i / 40), lerp(orlo(i / 20 - 1), chiglia(i / 20 - 1), j / corsi));
    c.stroke();
  }
  c.globalAlpha = 1;
  c.restore();
  // il capo di banda
  c.fillStyle = t("#d2b792");
  c.fill(pennino(curva(Array.from({ length: 13 }, (_, i) => [lerp(-l / 2, l / 2, i / 12), orlo(i / 6 - 1)]), 4), h * 0.07, [0.8, 0.8])!);
  c.restore();
}

export interface Rete {
  x: number;
  /** a terra */
  y: number;
  w: number;
  h: number;
  seme: number;
  /** quante campate */
  campate?: number;
}
const nodoRete = (o: Rete, i: number, u: number, v: number): P => {
  const n = o.campate ?? 2;
  const L = o.w / n;
  const cala = 0.16 * o.h * 4 * u * (1 - u);
  return [o.x - o.w / 2 + (i + u) * L, o.y - o.h + cala + v * o.h * (0.56 + 0.18 * Math.sin(u * 7 + i * 2 + o.seme) + 0.16 * 4 * u * (1 - u))];
};
/** Le reti stese ad asciugare tra i pali. */
export function reti(c: C, luce: NomeLuce, o: Rete): void {
  const t = tono(luce);
  const r = dado(o.seme);
  const n = o.campate ?? 2;
  for (let i = 0; i <= n; i++) palo(c, luce, o.x - o.w / 2 + (i * o.w) / n, o.y - o.h - 22, o.y + 4, 20, r, (r() - 0.5) * 16);
  for (let i = 0; i < n; i++) {
    // le maglie: due diagonali
    c.lineWidth = 2;
    const M = 17;
    const V = 13;
    for (const d of [-1, 1])
      for (let j = -V; j < M + V; j++) {
        c.strokeStyle = t(mix("#6c5f4e", "#c9b48c", r()));
        c.globalAlpha = 0.72;
        c.beginPath();
        let su = false;
        for (let k = 0; k <= V; k++) {
          const u = (j + (d > 0 ? k : V - k)) / M;
          if (u < 0 || u > 1) {
            su = false;
            continue;
          }
          const p = nodoRete(o, i, u, k / V);
          if (su) c.lineTo(p[0], p[1]);
          else c.moveTo(p[0], p[1]);
          su = true;
        }
        c.stroke();
      }
    c.globalAlpha = 1;
    for (const [v, g] of [[0, 7], [1, 5]]) {
      c.fillStyle = t("#a58f69");
      c.fill(pennino(Array.from({ length: 17 }, (_, k) => nodoRete(o, i, k / 16, v)), g, [1, 1])!);
    }
    // i galleggianti di corteccia
    for (let k = 1; k < 9; k++) {
      const p = nodoRete(o, i, k / 9, 0);
      pennellata(c, p[0], p[1], 20, 12, 0.1, t(k % 2 ? "#b4774a" : "#c99a62"), r, 0.95);
    }
  }
}
/** Le reti che «gocciolano luce»: gocce che si gonfiano, cadono e prendono il sole. */
export function gocceDiRete({ c }: Penna, f: Fotogramma, o: Rete): void {
  if (f.fuoco === "figure") return;
  const t = tempoAria(f);
  const r = dado(o.seme + 90);
  const n = o.campate ?? 2;
  c.save();
  c.fillStyle = mix(TAVOLOZZE[f.fondale].riflesso, "#ffffff", 0.3);
  for (let k = 0; k < 34; k++) {
    const p = nodoRete(o, (r() * n) | 0, 0.04 + r() * 0.92, 1);
    const dura = 1.8 + r() * 2.4;
    const u = ((t + r() * 9) % dura) / dura;
    const cade = clamp((u - 0.62) / 0.38);
    const y = p[1] + cade * cade * (o.y - p[1] + 6);
    if (y > o.y) continue;
    const R = 2.2 + 2.4 * clamp(u / 0.6);
    c.globalAlpha = 0.95 * clamp(u * 4) * (1 - cade * 0.5);
    c.beginPath();
    c.ellipse(p[0], y, R * (1 - cade * 0.4), R * (1 + cade * 1.6), 0, 0, TAU);
    c.fill();
  }
  c.restore();
}

/** La tana di canne degli Ospiti: una cupola di fasci legati, con la bocca aperta verso di noi. */
export function tanaDiCanne(c: C, luce: NomeLuce, o: { x: number; y: number; w: number; h: number; seme: number; bocca: { x: number; w: number; h: number } }): void {
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  const r = dado(o.seme);
  const { x, y, w, h, bocca: B } = o;
  const cupola = (k: number) => {
    const f = new Path2D();
    f.moveTo(x - (w / 2) * k, y);
    f.bezierCurveTo(x - (w / 2) * k * 1.02, y - h * 0.72 * k, x - w * 0.26 * k, y - h * k, x, y - h * k);
    f.bezierCurveTo(x + w * 0.26 * k, y - h * k, x + (w / 2) * k * 1.02, y - h * 0.72 * k, x + (w / 2) * k, y);
    f.closePath();
    return f;
  };
  const largo = (v: number) => (w / 2) * Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.3)));
  c.fillStyle = t("#8a6c43");
  c.fill(cupola(1));
  c.save();
  c.clip(cupola(1));
  // i fasci scendono dal colmo ai fianchi
  for (let i = 0; i < 1500; i++) {
    const v = Math.pow(r(), 0.9);
    const u = r() * 2 - 1;
    const px = x + u * largo(v);
    const giro = 0.5 + 0.5 * Math.sin(u * 19 + 1);
    const k = 0.34 + u * lato * 0.3 + v * 0.16 + (giro - 0.5) * 0.34 + (r() - 0.5) * 0.22;
    pennellata(c, px, y - v * h, 90, 9, Math.PI / 2 - u * (0.25 + v * 1.05), t(tre(["#54432f", "#a68750", "#e8cb86"], clamp(k))), r, 0.62);
  }
  c.restore();
  // le legature: giri di corda
  for (const v of [0.3, 0.58, 0.82]) {
    const L = largo(v) * 1.01;
    const Q = curva([[x - L, y - v * h], [x - L * 0.5, y - v * h + 20], [x, y - v * h + 27], [x + L * 0.5, y - v * h + 20], [x + L, y - v * h]], 8);
    c.fillStyle = t("#4c3d2e");
    c.fill(pennino(Q.map((p) => [p[0], p[1] + 5]), 13, [1, 1])!);
    c.fillStyle = t("#c8a96f");
    c.fill(pennino(Q, 9, [1, 1])!);
  }
  // la bocca: dentro è buio, in fondo si vede appena il letto di canne
  const b = new Path2D();
  b.moveTo(B.x - B.w / 2, y + 2);
  b.bezierCurveTo(B.x - B.w / 2, y - B.h * 0.8, B.x - B.w * 0.3, y - B.h, B.x, y - B.h);
  b.bezierCurveTo(B.x + B.w * 0.3, y - B.h, B.x + B.w / 2, y - B.h * 0.8, B.x + B.w / 2, y + 2);
  b.closePath();
  c.fillStyle = t("#3a3032");
  c.fill(b);
  c.save();
  c.clip(b);
  for (let i = 0; i < 260; i++) {
    const v = r();
    pennellata(c, B.x + (r() - 0.5) * B.w, y - B.h * v, 80, 10, Math.PI / 2 + (r() - 0.5) * 0.3, t(mix("#2c2529", "#5c4a3a", r() * (1 - v * 0.7))), r, 0.5);
  }
  for (let i = 0; i < 220; i++) pennellata(c, B.x + (r() - 0.5) * B.w, y - 4 - r() * r() * 46, 70 + r() * 60, 6, (r() - 0.5) * 0.4, t(tre(["#5f4c33", "#a98c56", "#dcc084"], 0.15 + r() * 0.6)), r, 0.7);
  c.restore();
  // l'orlo della bocca: un fascio grosso
  const O = curva([[B.x - B.w / 2, y + 2], [B.x - B.w * 0.47, y - B.h * 0.5], [B.x - B.w * 0.27, y - B.h * 0.92], [B.x, y - B.h * 1.0], [B.x + B.w * 0.27, y - B.h * 0.92], [B.x + B.w * 0.47, y - B.h * 0.5], [B.x + B.w / 2, y + 2]], 8);
  c.fillStyle = t("#5d4930");
  c.fill(pennino(O, 40, [1, 1])!);
  c.fillStyle = t("#c6a466");
  c.fill(pennino(O.map((p) => [p[0] + 4 * lato, p[1] - 5]), 24, [1, 1])!);
  for (let i = 2; i < O.length - 2; i += 6) {
    const a = Math.atan2(O[i + 1][1] - O[i - 1][1], O[i + 1][0] - O[i - 1][0]) + Math.PI / 2;
    trave(c, luce, [O[i][0] - Math.cos(a) * 22, O[i][1] - Math.sin(a) * 22], [O[i][0] + Math.cos(a) * 22, O[i][1] + Math.sin(a) * 22], 7, 0.3, r);
  }
  // le punte in cima e la frangia per terra
  for (let i = 0; i < 60; i++) {
    const a = (r() - 0.5) * 1.5;
    const l = 46 + r() * 66;
    c.fillStyle = t(tre(["#6a5334", "#b39156", "#edd394"], r()));
    c.fill(pennino([[x + a * 16, y - h * 0.98], [x + Math.sin(a) * l * 0.6, y - h - Math.cos(a) * l * 0.6], [x + Math.sin(a * 1.2) * l, y - h - Math.cos(a) * l]], 7, [1, 0])!);
  }
}
