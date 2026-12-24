// L'acqua del Lago del Vespro: «largo, grigio e oro». Dipinta, coi riflessi di quello
// che ci sta sopra, e la luna quando c'è.

import type { Fotogramma, Luogo, NomeLuce, Penna } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { TAU, clamp, dado, lerp, mix, rgba } from "../../../motore/numeri";
import { type Sfumatura, pennellata, sfuma } from "../../../motore/pittura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { tempoAria } from "../../../attrezzi/mondo/vento";

type C = CanvasRenderingContext2D;

/** I colori dell'acqua dall'orizzonte a qui: quelli della luce, portati verso il grigio e l'oro. */
export function acquaVespro(luce: NomeLuce): Sfumatura {
  const T = TAVOLOZZE[luce].acqua;
  if (luce === "notteLuna" || luce === "notteTempesta") return T;
  const t = tono(luce);
  return [[0, mix(T[0][1], t("#f2dca4"), 0.6)], [0.3, mix(T[1][1], t("#c0b99a"), 0.68)], [1, mix(T[2][1], t("#697c7c"), 0.76)]];
}
/** L'oro che ci galleggia sopra. */
export const oro = (luce: NomeLuce): string => (luce === "notteLuna" || luce === "notteTempesta" ? TAVOLOZZE[luce].riflesso : mix(TAVOLOZZE[luce].riflesso, "#ffd98a", 0.5));

/** Uno specchio d'acqua da `or` a `fondo`. `v0`: da che punto della sfumatura parte (0 = l'orizzonte vero). */
export function stendiAcqua(c: C, luce: NomeLuce, o: { da: number; a: number; or: number; fondo: number; seme: number; v0?: number }): void {
  const S = acquaVespro(luce);
  const r = dado(o.seme);
  const H = o.fondo - o.or;
  const v0 = o.v0 ?? 0;
  for (let y = o.or; y < o.fondo; y += 6) {
    c.fillStyle = sfuma(S, lerp(v0, 1, clamp((y - o.or) / (H * 0.85))));
    c.fillRect(o.da, y, o.a - o.da, 7);
  }
  const n = ((o.a - o.da) * H) / 260;
  const scuro = tono(luce)("#4e6470");
  for (let i = 0; i < n; i++) {
    const q = r();
    const v = lerp(v0, 1, Math.pow(q, 1.3));
    const chiara = r() < 0.26;
    pennellata(c, lerp(o.da, o.a, r()), o.or + Math.pow(q, 1.3) * H, 50 + r() * (70 + v * 150), 3 + v * 11 + r() * 4, 0, mix(sfuma(S, clamp(v + (r() - 0.5) * 0.14)), chiara ? oro(luce) : scuro, r() * (chiara ? 0.42 : 0.28)), r, 0.42);
  }
}

/**
 * Rimanda nell'acqua quello che è dipinto sopra la quota `y`: a strisce, che si spostano
 * di traverso sempre di più, come fa l'acqua quasi ferma.
 */
export function rimanda(c: C, cosa: HTMLCanvasElement, o: { w: number; h: number; y: number; giu: number; forza: number; schiaccia?: number; onda?: number }): void {
  const sx = cosa.width / o.w;
  const sy = cosa.height / o.h;
  const k = o.schiaccia ?? 1;
  const passo = 4;
  c.save();
  for (let d = 0; d < o.giu; d += passo) {
    const su = o.y - d / k - passo / k;
    if (su < 0) break;
    c.globalAlpha = o.forza * Math.pow(1 - d / o.giu, 0.8);
    const dx = Math.sin(d * 0.21) * (1.2 + d * 0.03) * (o.onda ?? 1) + Math.sin(d * 0.083 + 2) * (1 + d * 0.02) * (o.onda ?? 1);
    c.drawImage(cosa, 0, su * sy, cosa.width, (passo / k) * sy, dx, o.y + d, cosa.width / sx, passo + 0.6);
  }
  c.restore();
}
/** Dipinge delle cose su una tela a parte, le rimanda nell'acqua e poi le posa. */
export function conRiflesso(c: C, o: { w: number; h: number; y: number; giu: number; forza: number; schiaccia?: number; onda?: number }, disegna: (c: C) => void): void {
  const k = tela(o.w, o.h);
  disegna(contesto(k));
  rimanda(c, k, o);
  c.drawImage(k, 0, 0, o.w, o.h);
}
/** Strisce chiare e scure sopra i riflessi: l'acqua resta acqua. */
export function rompi(c: C, luce: NomeLuce, o: { da: number; a: number; or: number; fondo: number; seme: number; n: number; v0?: number }): void {
  const r = dado(o.seme);
  const S = acquaVespro(luce);
  for (let i = 0; i < o.n; i++) {
    const v = Math.pow(r(), 1.1);
    const y = lerp(o.or, o.fondo, v);
    pennellata(c, lerp(o.da, o.a, r()), y, 40 + r() * (60 + 130 * v), 2.5 + 6 * v, 0, mix(sfuma(S, clamp(lerp(o.v0 ?? 0, 1, v) - 0.1)), oro(luce), r() * 0.5), r, 0.34);
  }
}

// ------------------------------------------------------------------- la luna --
/** Le stelle e la luna, sopra il cielo dipinto. `x`, `y` nel mondo del suo strato. */
export function luna(c: C, o: { w: number; or: number; x: number; y: number; r: number; seme: number }): void {
  const r = dado(o.seme);
  for (let i = 0; i < o.w * 0.09; i++) {
    const x = r() * o.w;
    const y = Math.pow(r(), 1.3) * o.or * 0.86;
    if (Math.hypot(x - o.x, y - o.y) < o.r * 3.4) continue;
    c.globalAlpha = (0.25 + 0.65 * r()) * (1 - (y / o.or) * 0.7);
    c.fillStyle = r() < 0.3 ? "#fff2d2" : "#ffffff";
    c.beginPath();
    c.arc(x, y, 1 + Math.pow(r(), 3) * 2.4, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
  const g = c.createRadialGradient(o.x, o.y, o.r, o.x, o.y, o.r * 7);
  g.addColorStop(0, rgba("#eef2f6", 0.42));
  g.addColorStop(0.3, rgba("#dfe8f2", 0.16));
  g.addColorStop(1, rgba("#dfe8f2", 0));
  c.fillStyle = g;
  c.fillRect(o.x - o.r * 7, o.y - o.r * 7, o.r * 14, o.r * 14);
  c.save();
  c.beginPath();
  c.arc(o.x, o.y, o.r, 0, TAU);
  c.fillStyle = "#fbf8ea";
  c.fill();
  c.clip();
  for (const [x, y, k] of [[-0.3, -0.25, 0.34], [0.22, 0.1, 0.26], [-0.1, 0.42, 0.22], [0.42, -0.36, 0.16]]) {
    c.fillStyle = "rgba(196,204,214,.5)";
    c.beginPath();
    c.ellipse(o.x + x * o.r, o.y + y * o.r, k * o.r, k * o.r * 0.8, 0.4, 0, TAU);
    c.fill();
  }
  c.restore();
}
/** Dove cade la luna su uno strato a parallasse `p`: la scia le sta sempre sotto, anche se la camera si sposta. */
function sottoLaLuna(f: Fotogramma, x: number, m: Luogo["misura"], p: number): number {
  const su = (q: number) => {
    const z = Math.max(m.zMin, m.z0 * Math.pow(f.camera.z / m.z0, q));
    const mezzo = 960 / z;
    return { z, cx: clamp(lerp(m.cx, f.camera.x, q), mezzo, m.w - mezzo) };
  };
  const lei = su(P_LUNA);
  const qui = su(p);
  return qui.cx + ((x - lei.cx) * lei.z) / qui.z;
}
/** La parallasse della luna. */
export const P_LUNA = 0.1;
/** La scia della luna sull'acqua (`x` è la luna, nel suo strato): scaglie strette lontano e larghe vicino, che tremano. */
export function sciaDiLuna({ c }: Penna, f: Fotogramma, o: { x: number; m: Luogo["misura"]; p: number; or: number; fondo: number; largo: number; seme: number }): void {
  if (f.fondale !== "notteLuna" || f.fuoco === "figure") return;
  const r = dado(o.seme);
  const t = tempoAria(f);
  const x0 = sottoLaLuna(f, o.x, o.m, o.p);
  c.save();
  c.fillStyle = "#fdf9e6";
  for (let i = 0; i < 130; i++) {
    const v = Math.pow(r(), 1.5);
    const fase = r() * TAU;
    const b = 0.5 + 0.5 * Math.sin(t * (0.8 + r()) + fase);
    const x = x0 + (r() + r() - 1) * o.largo * (0.25 + v) + Math.sin(t * 0.6 + fase) * 5;
    const l = (8 + 46 * v) * (0.4 + r());
    const y = lerp(o.or + 4, o.fondo, v);
    c.globalAlpha = (0.2 + 0.6 * b) * (1 - v * 0.65);
    c.beginPath();
    c.ellipse(x, y, l, 1.3 + 3.2 * v, 0, 0, TAU);
    c.fill();
  }
  c.restore();
}
