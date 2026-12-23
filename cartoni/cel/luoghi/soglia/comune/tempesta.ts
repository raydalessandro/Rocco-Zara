// Il tempo brutto: il fronte che avanza, le cortine d'acqua lontane, la pioggia, la
// saetta. Tutto dipende da `meteo` e dal tempo: stessa scena, stessa tempesta.

import type { Fotogramma, Luce, Penna } from "../../../motore/contratti";
import { contesto, pennino, tela } from "../../../motore/inchiostro";
import { mescolaLuce } from "../../../motore/luci";
import { type P, TAU, clamp, dado, lerp, liscio, mix, rgba } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { TAVOLOZZE } from "./tavolozza";
import { tempoAria } from "./vento";

// ------------------------------------------------------------------ per la regia --
/** Un lampo solo, morbido: sale in fretta, un secondo respiro più basso, e si spegne in un secondo. */
export function lampo(t: number, quando: number): number {
  const u = t - quando;
  if (u <= 0 || u > 1.3) return 0;
  const su = clamp(u / 0.09);
  return clamp(su * Math.exp(-u * 4.2) + 0.42 * Math.exp(-Math.pow((u - 0.42) / 0.13, 2)));
}
/** La luce della scena sotto il lampo: fredda e chiara, viene dal cielo. */
export const conLampo = (l: Luce, k: number): Luce =>
  mescolaLuce(
    l,
    {
      ...l,
      ombra: "#8e9cc8",
      filo: { colore: "#f2f6ff", forza: 1 },
      tinta: { alto: "#b9c8ee", mezzo: "#d3def6", basso: "#aab8d8", forza: 0.8 },
    },
    clamp(k) * 0.8,
  );

// -------------------------------------------------------------------- il fronte --
const FW = 3200;
const FH = 900;
let fronteDipinto: HTMLCanvasElement | null = null;
/**
 * Il fronte, dipinto una volta: una riva di pietra bassa e lunga, con la testa a sinistra
 * e le torri che salgono dietro. La pancia è piatta e scura, e sotto c'è una fessura di
 * luce verde grigia, dove già piove.
 */
function dipingiFronte(): HTMLCanvasElement {
  const k = tela(FW, FH);
  const c = contesto(k);
  const r = dado(71);
  const PANCIA = FH * 0.86;
  /** la cima della riva: bassa in testa, poi sale fin fuori dal quadro */
  const cima = (x: number) => {
    const u = x / FW;
    return PANCIA - 60 - 860 * Math.pow(u, 0.62) * (0.9 + 0.1 * Math.sin(u * 16)) + 26 * Math.sin(u * 47);
  };
  // il corpo: strati orizzontali, più scuri verso la pancia
  for (let i = 0; i < 15000; i++) {
    const x = Math.pow(r(), 0.8) * FW;
    const y0 = Math.max(-20, cima(x) + 30);
    const y = lerp(y0, PANCIA, Math.pow(r(), 0.75));
    const v = clamp((y - y0) / Math.max(60, PANCIA - y0));
    const strato = Math.sin(y * 0.034 + Math.sin(x * 0.0028) * 1.8 + Math.sin(x * 0.0009) * 2);
    const col = mix(mix("#7d88a2", "#49516a", clamp(v * 1.25)), strato > 0.4 ? "#8c96ae" : "#3a4159", 0.12 + 0.2 * r());
    const orlo = clamp(x / 160);
    pennellata(c, x, y, 90 + 190 * r(), 14 + 24 * r(), Math.cos(x * 0.0028) * 0.1 + (r() - 0.5) * 0.12, col, r, 0.62 * orlo);
  }
  // le torri lungo la cima, tonde, con la luce che resta dalla parte del sereno
  const L: number[][] = [];
  for (let i = 0; i < 95; i++) {
    const x = Math.pow(i / 95, 1.1) * FW + (r() - 0.5) * 50;
    const R = 38 + 95 * Math.pow(x / FW, 0.5) * (0.6 + r() * 0.8);
    L.push([x, cima(x) + R * (0.35 + r() * 0.7), R]);
  }
  L.sort((p, q) => q[2] - p[2]);
  for (const [X, Y, R] of L)
    for (let j = 0; j < R * 1.7; j++) {
      const a = r() * TAU;
      const d = Math.sqrt(r()) * R;
      const x = X + Math.cos(a) * d;
      const y = Math.min(PANCIA - 4, Y + Math.sin(a) * d * 0.85);
      const l = (-(x - X) * 0.7 - (y - Y)) / R;
      const col = l > 0.45 ? mix("#aab3c8", "#e4e2e4", clamp((l - 0.45) * 1.7)) : mix("#535c76", "#8a94ae", clamp(l + 0.6));
      pennellata(c, x, y, R * 0.5, R * 0.26, r() * TAU, col, r, 0.55);
    }
  // la pancia, piatta, a mensola
  for (let i = 0; i < 1500; i++) {
    const x = 20 + Math.pow(r(), 0.8) * FW;
    pennellata(c, x, PANCIA - 26 + r() * 30 + Math.sin(x * 0.004) * 8, 130 + r() * 170, 9 + r() * 10, (r() - 0.5) * 0.05, mix("#343b52", "#4d5670", r()), r, 0.6 * clamp(x / 140));
  }
  // la testa si sfilaccia nel cielo
  c.globalCompositeOperation = "destination-out";
  const g = c.createLinearGradient(0, 0, 330, 0);
  g.addColorStop(0, "rgba(0,0,0,1)");
  g.addColorStop(0.25, "rgba(0,0,0,.8)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 330, FH);
  return k;
}
/** Una macchia che sfuma da tutti i lati: per i teli d'acqua. */
let telo: HTMLCanvasElement | null = null;
function dipingiTelo(): HTMLCanvasElement {
  const k = tela(128, 128);
  const c = contesto(k);
  const g = c.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, "rgba(118,132,154,0)");
  g.addColorStop(0.35, "rgba(118,132,154,1)");
  g.addColorStop(0.7, "rgba(142,156,176,.8)");
  g.addColorStop(1, "rgba(118,132,154,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  c.globalCompositeOperation = "destination-in";
  const v = c.createLinearGradient(0, 0, 0, 128);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(0.45, "rgba(0,0,0,.8)");
  v.addColorStop(0.9, "rgba(0,0,0,1)");
  v.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = v;
  c.fillRect(0, 0, 128, 128);
  return k;
}

/** Il cielo che si muove: fronte, cortine, bagliore nelle nuvole, saetta. Si chiama dallo strato delle nuvole. */
export function cieloVivo(pn: Penna, f: Fotogramma, { w, or }: { w: number; or: number }): void {
  const { c } = pn;
  const { fronte, lampo: L, saetta, pioggia, vento, verso } = f.meteo;
  const t = tempoAria(f);
  const molle = f.fuoco === "figure";
  // la parte di cielo che si vede davvero: il fronte entra dal bordo del quadro
  const m = c.getTransform().inverse();
  const largo = c.canvas.width;
  const sx = m.transformPoint({ x: 0, y: 0 }).x;
  const dx = m.transformPoint({ x: largo, y: 0 }).x;
  const vista = dx - sx;
  if (fronte > 0) {
    fronteDipinto ??= dipingiFronte();
    const x = lerp(dx - vista * 0.02, sx - vista * 0.75, fronte) + Math.sin(t * 0.2) * 6;
    c.globalAlpha = clamp(fronte * 5);
    const h = or * 1.1;
    // il cielo davanti al fronte si spegne
    const g = c.createLinearGradient(x - vista * 0.5, 0, x + 200, 0);
    g.addColorStop(0, "rgba(72,82,108,0)");
    g.addColorStop(1, `rgba(72,82,108,${0.5 * clamp(fronte * 3)})`);
    c.fillStyle = g;
    c.fillRect(sx - 50, 0, vista + 100, or + 60);
    c.drawImage(fronteDipinto, x, -or * 0.02, Math.max(vista * 1.9, dx - x + 60), h);
    c.globalAlpha = 1;
  }
  const acqua = Math.max(pioggia, fronte * 0.8);
  if (acqua > 0) cortine(c, t, { sx, vista, or, forza: acqua, verso, vento, da: fronte > 0 && pioggia < 0.5 ? lerp(1, 0, liscio(fronte)) + 0.1 : -0.2 });
  if (L > 0) {
    // il lampo accende le nuvole da dentro
    const cx = sx + vista * (saetta?.x ?? 0.62);
    c.save();
    c.globalCompositeOperation = "screen";
    for (const [dx, dy, R, a] of [[0, 0.2, 0.55, 0.85], [-0.2, 0.42, 0.34, 0.5], [0.22, 0.5, 0.3, 0.45]]) {
      const g = c.createRadialGradient(cx + dx * vista, or * dy, 0, cx + dx * vista, or * dy, vista * R);
      g.addColorStop(0, `rgba(222,232,255,${a * L})`);
      g.addColorStop(0.4, `rgba(168,186,236,${a * L * 0.45})`);
      g.addColorStop(1, "rgba(150,170,230,0)");
      c.fillStyle = g;
      c.fillRect(sx - 50, 0, vista + 100, or + 200);
    }
    c.restore();
    if (saetta && L > 0.12) disegnaSaetta(c, cx, or, saetta.seme, L, molle, w);
  }
}

function disegnaSaetta(c: CanvasRenderingContext2D, x: number, or: number, seme: number, k: number, molle: boolean, _w: number): void {
  const r = dado(seme * 97 + 5);
  const ramo = (x0: number, y0: number, y1: number, storta: number): number[][] => {
    const P = [[x0, y0]];
    let q = x0;
    const n = Math.max(4, Math.round((y1 - y0) / 42));
    for (let i = 1; i <= n; i++) {
      q += (r() - 0.5) * 62 + storta * 26;
      P.push([q, lerp(y0, y1, i / n) + (r() - 0.5) * 14]);
    }
    return P;
  };
  const tronco = ramo(x, or * 0.26, or - 6, r() - 0.5);
  const rami = [2, 5, 8, 11].filter((i) => i < tronco.length - 2).map((i) => ramo(tronco[i][0], tronco[i][1], tronco[i][1] + 110 + r() * 160, r() < 0.5 ? -1.1 : 1.1));
  c.save();
  c.lineJoin = "round";
  const linea = (P: number[][], w: number) => {
    c.beginPath();
    P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.lineWidth = w;
    c.stroke();
  };
  c.strokeStyle = "#a9bcf4";
  for (const [w, a] of [[34, 0.07], [18, 0.12], [9, 0.22]]) {
    c.globalAlpha = a * k;
    linea(tronco, w);
    for (const P of rami) linea(P, w * 0.5);
  }
  c.globalAlpha = clamp(k * 1.6) * (molle ? 0.5 : 1);
  c.fillStyle = "#f7faff";
  c.fill(pennino(tronco, 7, [1, 0.3])!);
  for (const P of rami) c.fill(pennino(P, 3.6, [0.9, 0])!);
  c.restore();
}

/** La pioggia vista da lontano: teli grigi che pendono dalle nuvole e camminano. */
function cortine(c: CanvasRenderingContext2D, t: number, o: { sx: number; vista: number; or: number; forza: number; verso: number; vento: number; da: number }): void {
  const r = dado(37);
  for (let i = 0; i < 11; i++) {
    const W = o.vista * (0.07 + r() * 0.12);
    const u = (((r() + t * o.verso * 0.004) % 1.2) + 1.2) % 1.2;
    const al = o.forza * (0.16 + r() * 0.16) * clamp((u - o.da) * 5) * clamp((1.2 - u) * 8);
    if (al <= 0.005) continue;
    const x = o.sx + (u - 0.1) * o.vista;
    const k = o.verso * o.vento * 130;
    telo ??= dipingiTelo();
    c.globalAlpha = Math.min(1, al * 1.5);
    c.save();
    c.transform(1, 0, -k / o.or, 1, k, 0);
    c.drawImage(telo, x, o.or * 0.35, W * 1.5, o.or * 0.72);
    c.restore();
    c.globalAlpha = 1;
  }
}

// ------------------------------------------------------------------- la pioggia --
const GOCCE = (() => {
  const r = dado(101);
  return Array.from({ length: 620 }, () => [r(), r(), r(), r()]);
})();
/** La pioggia davanti a noi, in coordinate di schermo: tre distanze, inclinata dal vento. */
export function pioggia(pn: Penna, f: Fotogramma, asciutto?: readonly P[]): void {
  if (f.meteo.pioggia <= 0) return;
  if (!asciutto) return cade(pn, f);
  // sotto un tetto non piove: la pioggia si disegna a parte, e lì si toglie, coi bordi morbidi
  const { c } = pn;
  const { width: w, height: h } = c.canvas;
  if (!aParte || aParte.width !== w || aParte.height !== h) aParte = tela(w, h);
  const q = contesto(aParte);
  const m = c.getTransform();
  q.setTransform(1, 0, 0, 1, 0, 0);
  q.clearRect(0, 0, w, h);
  q.setTransform(m);
  cade({ ...pn, c: q }, f);
  const { x, y, z } = f.camera;
  q.save();
  q.globalCompositeOperation = "destination-out";
  q.filter = `blur(${(16 * z * m.a).toFixed(1)}px)`;
  q.fillStyle = "#000";
  q.beginPath();
  asciutto.forEach((p, i) => q[i ? "lineTo" : "moveTo"](960 + (p[0] - x) * z, 540 + (p[1] - y) * z));
  q.fill();
  q.restore();
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(aParte, 0, 0);
  c.restore();
}
let aParte: HTMLCanvasElement | null = null;
function cade({ c }: Penna, f: Fotogramma): void {
  const { pioggia: k, vento, verso } = f.meteo;
  const t = f.mondo; // l'acqua va a 24: a 12 sfarfalla
  const a = verso * (0.08 + 0.62 * vento);
  c.save();
  c.lineCap = "round";
  // l'acqua nell'aria: un velo che il vento increspa
  const g = c.createLinearGradient(0, 0, 0, 1080);
  const v = 0.2 * k;
  g.addColorStop(0, `rgba(168,184,206,${v * 0.6})`);
  g.addColorStop(0.62, `rgba(176,192,212,${v})`);
  g.addColorStop(1, `rgba(168,184,206,${v * 0.5})`);
  c.fillStyle = g;
  c.fillRect(0, 0, 1920, 1080);
  // di notte la tinta mangia le gocce: si disegnano più chiare
  const buio = f.fondale === "notteTempesta" ? 1.9 : 1.15;
  const n = Math.round(GOCCE.length * (0.25 + 0.75 * k));
  for (let i = 0; i < n; i++) {
    const [u, w, p, q] = GOCCE[i];
    const piano = i % 9 === 0 ? 2 : i % 3 === 0 ? 1 : 0;
    const vel = [1500, 2100, 2900][piano] * (0.85 + 0.3 * p);
    const l = [46, 78, 150][piano] * (0.7 + 0.6 * q) * (0.7 + 0.5 * k);
    const y = ((w * 1500 + t * vel) % 1500) - 200;
    const giri = Math.floor((w * 1500 + t * vel) / 1500);
    // a ogni giro cade in un punto diverso
    const x0 = (((u + giri * 0.618) % 1) * 2900 - 500) + a * y;
    c.strokeStyle = `rgba(222,232,246,${Math.min(1, [0.26, 0.36, 0.24][piano] * (0.6 + 0.4 * q) * buio)})`;
    c.lineWidth = [1.3, 2, 3.6][piano];
    c.beginPath();
    c.moveTo(x0, y);
    c.lineTo(x0 - a * l, y - l);
    c.stroke();
  }
  c.restore();
}

/** Le gocce che si gonfiano sull'orlo di un tetto e cadono, una ogni tanto per punto. Nel mondo del luogo. */
export function gocciola({ c }: Penna, f: Fotogramma, orlo: readonly P[], terra: number): void {
  const k = f.meteo.pioggia;
  if (k <= 0.05) return;
  c.save();
  c.lineCap = "round";
  c.fillStyle = "#e6eef8";
  c.strokeStyle = "#e6eef8";
  orlo.forEach(([x, y], i) => {
    const ogni = 0.8 + ((i * 0.618) % 1) * 0.9;
    const u = ((f.mondo + i * 0.47) % ogni) - 0.34;
    if (u < 0) {
      // si gonfia, attaccata alla roccia
      const s = 1 + u / 0.34;
      c.globalAlpha = 0.75 * k;
      c.beginPath();
      c.ellipse(x, y + 5 * s, 2.6 * s, 5.5 * s, 0, 0, TAU);
      c.fill();
      return;
    }
    const giu = 1500 * u * u + 60 * u;
    const fine = terra + (i % 3) * 9;
    if (y + giu < fine) {
      c.globalAlpha = 0.8 * k;
      c.lineWidth = 3.4;
      c.beginPath();
      c.moveTo(x, y + giu);
      c.lineTo(x, y + giu - Math.min(giu, 8 + 46 * u));
      c.stroke();
      return;
    }
    const w = (u - (Math.sqrt(3600 + 6000 * (fine - y)) - 60) / 3000) / 0.22;
    if (w > 1) return;
    c.globalAlpha = (1 - w) * 0.8 * k;
    c.lineWidth = 2.2;
    c.beginPath();
    for (const d of [-1, -0.35, 0.4, 1]) {
      c.moveTo(x + d * 14 * (0.3 + w), fine - 15 * w * (1.6 - w));
      c.lineTo(x + d * 18 * (0.3 + w), fine - 15 * w * (1.6 - w) - 5 * (1 - w));
    }
    c.stroke();
  });
  c.restore();
}

const SCHIZZI = (() => {
  const r = dado(103);
  return Array.from({ length: 260 }, () => [r(), r(), r(), r()]);
})();
/** Dove l'acqua batte: coroncine sul prato e sulle pietre. Nel mondo del luogo. */
export function schizzi({ c }: Penna, f: Fotogramma, alto: (x: number) => number, fondo: number, coperto?: (x: number, y: number) => boolean): void {
  const k = f.meteo.pioggia;
  if (k <= 0.05) return;
  const hw = 960 / f.camera.z;
  c.save();
  c.lineCap = "round";
  c.strokeStyle = "#e2ebf6";
  for (const [u, v, p, q] of SCHIZZI) {
    if (p > k) continue;
    const e = f.mondo * 2.6 + q;
    const giro = Math.floor(e);
    const w = e - giro;
    const x = f.camera.x + (((u + giro * 0.618) % 1) * 2 - 1) * hw;
    const y0 = alto(x);
    const vv = (v + giro * 0.377) % 1;
    const y = y0 + 10 + vv * (fondo - y0);
    if (coperto?.(x, y)) continue;
    const s = 5 + 13 * vv;
    c.globalAlpha = (1 - w) * 0.7;
    c.lineWidth = 1.4 + vv * 1.4;
    c.beginPath();
    for (const d of [-1, -0.3, 0.45, 1.1]) {
      const X = x + d * s * (0.3 + w);
      const Y = y - s * (1.3 * w * (1.6 - w)) * (1.2 - Math.abs(d) * 0.4);
      c.moveTo(X, Y);
      c.lineTo(X + d * s * 0.22, Y - s * 0.3 * (1 - w));
    }
    c.stroke();
  }
  c.restore();
}

/** Fili e foglie che volano quando il vento è forte. Coordinate di schermo. */
export function volanti({ c }: Penna, f: Fotogramma): void {
  const { vento, verso } = f.meteo;
  const k = clamp((vento - 0.5) * 2);
  if (k <= 0) return;
  const r = dado(59);
  const t = tempoAria(f);
  c.save();
  for (let i = 0; i < 26 * k; i++) {
    const vel = 620 + r() * 700;
    const x = (((r() * 2300 + t * vel * verso) % 2300) + 2300) % 2300 - 190;
    const y = 120 + r() * 900 + Math.sin(t * (2 + r() * 2) + i) * 70;
    const l = 9 + r() * 15;
    c.save();
    c.translate(x, y);
    c.rotate(t * (4 + r() * 5) + i);
    c.fillStyle = TAVOLOZZE[f.fondale].terra.sat < 0.7 ? mix("#7d8570", "#a89a70", r()) : mix("#8a9a4c", "#d2b45a", r());
    c.globalAlpha = 0.8;
    c.beginPath();
    c.ellipse(0, 0, l, l * 0.24 * (0.4 + 0.6 * Math.abs(Math.sin(t * 6 + i))), 0, 0, TAU);
    c.fill();
    c.restore();
  }
  c.restore();
}

/** Tutta l'aria davanti all'obiettivo, con una zona (nel mondo del luogo) dove non piove. */
export const ariaCon = (asciutto: readonly P[]) => (pn: Penna, f: Fotogramma): void => aria(pn, f, asciutto);
/** Tutta l'aria davanti all'obiettivo: si aggancia a `luogo.aria`. */
export function aria(pn: Penna, f: Fotogramma, asciutto?: readonly P[]): void {
  if (f.meteo.fronte > 0 && f.fondale !== "notteTempesta") {
    // sotto il fronte la terra perde il sole, da destra
    const { c } = pn;
    const x = lerp(1920, -900, f.meteo.fronte);
    const g = c.createLinearGradient(x - 300, 0, x + 900, 0);
    g.addColorStop(0, "rgba(118,128,162,0)");
    g.addColorStop(1, "rgba(118,128,162,.62)");
    c.save();
    c.globalCompositeOperation = "multiply";
    c.fillStyle = g;
    c.fillRect(0, 0, 1920, 1080);
    c.restore();
  }
  volanti(pn, f);
  if (f.meteo.nebbia > 0) {
    const { c } = pn;
    const col = TAVOLOZZE[f.fondale].foschia.colore;
    const g = c.createLinearGradient(0, 480, 0, 1080);
    g.addColorStop(0, rgba(col, 0));
    g.addColorStop(1, rgba(col, 0.26 * f.meteo.nebbia));
    c.fillStyle = g;
    c.fillRect(0, 480, 1920, 600);
  }
  pioggia(pn, f, asciutto);
}
