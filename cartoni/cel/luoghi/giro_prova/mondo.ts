// cartoni/cel/luoghi/giro_prova/mondo.ts — un prato che si può guardare da ogni parte.
//
// Tre cose, ognuna dipinta una volta sola coi pennelli di sempre:
//   l'ORIZZONTE  una striscia che fa tutto il giro: monti e lago da un lato, l'Aperto dall'altro, il bosco dietro;
//   il TERRENO   il prato visto dall'alto, che la camera guarda in prospettiva;
//   le PIANTE    ciuffi, fiori, sassi, alberi: sagome dipinte, ognuna al suo posto vero, sempre voltate verso di noi.

import type { Fotogramma, NomeLuce } from "../../motore/contratti";
import { Forma, contesto, pennino, tela } from "../../motore/inchiostro";
import { TAU, clamp, curva, dado, lerp, liscio, mix, rgba } from "../../motore/numeri";
import { pennellata, sfuma } from "../../motore/pittura";
import { type Obiettivo, orizzonte, vista } from "../../set/camera";
import type { Masso, Quadro3D } from "../../set/proietta";
import { dipingiNuvole } from "../soglia/comune/cieli";
import { albero, bosco, cresta, foschia, masso } from "../soglia/comune/natura";
import { TAVOLOZZE } from "../soglia/comune/tavolozza";

type C = CanvasRenderingContext2D;
const LUCE: NomeLuce = "giorno";
const T = TAVOLOZZE[LUCE];

// ------------------------------------------------------------- l'orizzonte --
const PW = 8192;
const PH = 860;
const OR = 700;
/** la striscia comincia guardando da questa parte (0 = verso +z, π/2 = verso +x) */
const INIZIO = Math.PI / 4;
const SOLE = (-140 * Math.PI) / 180;

function dipingiOrizzonte(): HTMLCanvasElement {
  const k = tela(PW, PH);
  const c = contesto(k);
  const r = dado(11);
  const col = (x: number, y: number) => {
    const a = INIZIO + (x / PW) * TAU;
    return mix(sfuma(T.cielo.ombra, clamp(y / OR)), sfuma(T.cielo.sole, clamp(y / OR)), liscio(0.5 + 0.62 * Math.cos(a - SOLE)));
  };
  for (let y = 0; y < PH; y += 10)
    for (let x = 0; x < PW; x += 64) {
      c.fillStyle = col(x, y);
      c.fillRect(x, y, 65, 11);
    }
  for (let i = 0; i < 9000; i++) {
    const x = r() * PW;
    const y = r() * (OR + 30);
    pennellata(c, x, y, 90 + r() * 130, 14 + r() * 20, (r() - 0.5) * 0.25, col(x, y + r() * 40 - 20), r, 0.3);
  }
  const N = dipingiNuvole(LUCE, 3, { w: PW, h: PH, or: OR });
  c.drawImage(N, 0, 0, PW, PH);
  const L = tela(PW, PH);
  const l = contesto(L);
  const u = (v: number) => v * PW;
  const cime = (da: number, a: number, alta: number, n: number, seme: number) => {
    const q = dado(seme);
    return Array.from({ length: n + 1 }, (_, i) => {
      const v = i / n;
      return [u(lerp(da, a, v)), OR - 2 - alta * Math.pow(Math.sin(Math.PI * v), 0.8) * (i % 2 ? 0.75 + 0.35 * q() : 0.4 + 0.25 * q())];
    });
  };
  // i monti dietro il lago, a tre quinte; le colline azzurre in fondo all'Aperto
  cresta(l, LUCE, { pts: cime(0.4, 0.84, 215, 16, 3), y0: OR + 8, ombra: "#8fb0c4", sole: "#c9d6d6", n: 4200, w: 32, seme: 3 });
  cresta(l, LUCE, { pts: cime(0.44, 0.8, 120, 18, 5), y0: OR + 10, ombra: "#6d9aa6", sole: "#9dbcb2", n: 3400, w: 26, seme: 5 });
  cresta(l, LUCE, { pts: cime(0.005, 0.46, 44, 14, 9), y0: OR + 8, ombra: "#a9bcc4", sole: "#d3d3bf", n: 1800, w: 28, seme: 9 });
  cresta(l, LUCE, { pts: cime(0.76, 0.998, 96, 9, 12), y0: OR + 10, ombra: "#7fa08c", sole: "#c1c08a", n: 1700, w: 28, seme: 12 });
  // la sponda di là, e il bosco dell'altro versante
  const dosso = (da: number, a: number, h: number) => (x: number) => h * Math.sin(Math.PI * clamp((x / PW - da) / (a - da))) * (0.75 + 0.2 * Math.sin(x * 0.011) + 0.15 * Math.sin(x * 0.037));
  bosco(l, LUCE, { da: u(0.47), a: u(0.76), y: () => OR + 12, h: dosso(0.47, 0.76, 48), seme: 1 });
  bosco(l, LUCE, { da: u(0.74), a: u(0.985), y: () => OR + 16, h: dosso(0.74, 0.985, 92), seme: 4, scala: 1.1 });
  foschia(l, LUCE, PW, OR, 100, 60);
  c.drawImage(L, 0, 0);
  return k;
}

// --------------------------------------------------------------- il terreno --
/** la riva del lago, dalla parte di −x */
const riva = (z: number) => -1750 + 190 * Math.sin(z / 900) + 90 * Math.sin(z / 370 + 1);
/** il sentiero, dove i due mondi si toccano */
const sentiero = (z: number) => 60 + 150 * Math.sin(z / 1100 + 0.5) + 40 * Math.sin(z / 430);
const onda = (x: number, z: number) => Math.sin(x * 0.0021 + 1.3 * Math.sin(z * 0.0013)) * 0.6 + Math.sin(z * 0.0034 + x * 0.0011) * 0.4;
/** quanto è Aperto, quanto è prato d'acqua */
const oro = (x: number, z: number) => liscio(clamp((x + 420 * onda(x, z) + 500) / 2300));

function prato(x: number, z: number, u: number): string {
  const o = oro(x, z);
  const verde = mix("#6b8c42", "#a6a94c", clamp(0.45 + 0.4 * onda(x * 1.7, z * 1.3) + (u - 0.5) * 0.4));
  const giallo = mix("#c9a54e", "#e6cb7c", clamp(0.5 + 0.4 * onda(z, x) + (u - 0.5) * 0.4));
  return mix(verde, giallo, o);
}
function terra(x: number, z: number, u: number): string {
  const d = x - riva(z);
  if (d < 0) return mix(sfuma(T.acqua, clamp(0.35 + 0.35 * u + 0.2 * onda(x * 2, z * 3))), "#6fa3ad", 0.3);
  if (d < 95) return mix("#cdb887", "#a99a6c", u);
  const s = Math.abs(x - sentiero(z)) / (62 + 10 * Math.sin(z / 190));
  const p = prato(x, z, u);
  return s < 1.25 ? mix(mix("#cbb083", "#b2946a", u), p, liscio(clamp((s - 0.72) / 0.5))) : p;
}

interface Tessuto {
  px: Uint8ClampedArray;
  n: number;
  /** mezza larghezza nel mondo */
  m: number;
}
function dipingiTerra(n: number, m: number, tocchi: number, grande: number): Tessuto[] {
  const k = tela(n, n);
  const c = k.getContext("2d", { willReadFrequently: true })!;
  const s = n / (2 * m);
  const r = dado(29);
  const q = n / 96;
  for (let i = 0; i < 96; i++)
    for (let j = 0; j < 96; j++) {
      c.fillStyle = terra(((i + 0.5) * q) / s - m, ((j + 0.5) * q) / s - m, 0.5);
      c.fillRect(i * q, j * q, q + 1, q + 1);
    }
  for (let i = 0; i < tocchi; i++) {
    const x = (r() * 2 - 1) * m;
    const z = (r() * 2 - 1) * m;
    const acqua = x < riva(z);
    pennellata(c, (x + m) * s, (z + m) * s, grande * (0.6 + r()) * s * (acqua ? 1.8 : 1), grande * 0.3 * s, acqua ? (r() - 0.5) * 0.3 : r() * TAU, terra(x, z, r()), r, 0.62);
  }
  // versioni sempre più piccole, per chi sta lontano
  const out: Tessuto[] = [];
  let da = k;
  for (let l = 0, w = n; l < 5; l++, w /= 2) {
    if (l) {
      const g = tela(w, w);
      const gc = g.getContext("2d", { willReadFrequently: true })!;
      gc.imageSmoothingQuality = "high";
      gc.drawImage(da, 0, 0, w, w);
      da = g;
    }
    out.push({ px: da.getContext("2d")!.getImageData(0, 0, w, w).data, n: w, m });
  }
  return out;
}

// ---------------------------------------------------------------- le piante --
interface Pianta {
  x: number;
  z: number;
  /** alta così, nel mondo */
  h: number;
  img: HTMLCanvasElement;
  /** quanto si piega al vento, e la sua fase */
  molle: number;
  fase: number;
}

function ciuffo(col: string, seme: number, fiore?: string): HTMLCanvasElement {
  const k = tela(150, 130);
  const c = contesto(k);
  const r = dado(seme);
  const fili = 11;
  for (let i = 0; i < fili; i++) {
    const a = (i / (fili - 1) - 0.5) * 1.5 + (r() - 0.5) * 0.3;
    const l = (60 + r() * 56) * (1 - 0.3 * Math.abs(a));
    const x0 = 75 + (r() - 0.5) * 50;
    const punta = r() < 0.6 ? mix(col, "#f6e6a0", 0.2 + r() * 0.35) : mix(col, "#35502f", r() * 0.35);
    const g = c.createLinearGradient(0, 128, 0, 128 - l);
    g.addColorStop(0, rgba(col, 0));
    g.addColorStop(0.25, rgba(col, 0.9));
    g.addColorStop(1, punta);
    c.fillStyle = g;
    const x1 = x0 + Math.sin(a) * l * 0.8;
    const y1 = 128 - l;
    c.fill(pennino(curva([[x0, 129], [lerp(x0, x1, 0.35), lerp(129, y1, 0.55)], [x1, y1]], 5), 7.5, [0.9, 0])!);
    if (fiore && i % 4 === 1) {
      for (let p = 0; p < 6; p++) {
        c.fillStyle = mix(fiore, "#ffffff", r() * 0.3);
        c.beginPath();
        c.ellipse(x1 + Math.cos((p / 6) * TAU) * 6, y1 + Math.sin((p / 6) * TAU) * 5, 5.4, 3.6, (p / 6) * TAU, 0, TAU);
        c.fill();
      }
      c.fillStyle = "#e9b23c";
      c.beginPath();
      c.arc(x1, y1, 3.4, 0, TAU);
      c.fill();
    }
  }
  return k;
}

function semina(): Pianta[] {
  const r = dado(83);
  const tinte = 7;
  const verdi = Array.from({ length: tinte }, (_, i) => mix("#6f8f45", "#d5b45c", i / (tinte - 1)));
  const erbe = verdi.map((v, i) => [1, 2, 3, 4].map((s) => ciuffo(v, i * 10 + s)));
  const fiori = verdi.map((v, i) => ["#fffaf0", "#ffd24d", "#b3a8ea"].map((f, j) => ciuffo(v, i * 10 + j + 5, f)));
  const P: Pianta[] = [];
  for (let i = 0; i < 26000; i++) {
    const a = r() * TAU;
    const d = 3300 * Math.pow(r(), 0.62);
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    if (x < riva(z) + 60 || Math.abs(x - sentiero(z)) < 46 + r() * 34) continue;
    const t = clamp(Math.round(oro(x, z) * (tinte - 1) + (r() - 0.5) * 1.6), 0, tinte - 1);
    // verso l'orlo del prato l'erba si abbassa fino a sparire: da in alto non si deve vedere dove finisce
    const h = (34 + 50 * Math.pow(r(), 1.4) + 22 * clamp(onda(x * 2, z * 2))) * Math.sqrt(clamp((3300 - d) / 1300));
    P.push({ x, z, h, img: r() < 0.05 ? fiori[t][(r() * 3) | 0] : erbe[t][(r() * 4) | 0], molle: 0.22, fase: r() * TAU });
  }
  // le canne sulla riva
  for (let i = 0; i < 900; i++) {
    const z = (r() * 2 - 1) * 4200;
    P.push({ x: riva(z) + (r() - 0.6) * 130, z, h: 110 + r() * 110, img: erbe[2 + ((r() * 3) | 0)][(r() * 4) | 0], molle: 0.16, fase: r() * TAU });
  }
  for (const [x, z, w, seme] of [[-760, -520, 130, 5], [-880, -430, 70, 12], [980, -700, 150, 8], [1150, 260, 80, 21], [-560, 900, 95, 17], [420, 1080, 60, 31]]) {
    const k = tela(w * 2 * 1.6, w * 1.6);
    const c = contesto(k);
    masso(c, LUCE, { x: k.width / 2, y: k.height - 12, w: w * 1.25, h: w * 1.05, seme });
    P.push({ x, z, h: w * 1.28, img: k, molle: 0, fase: 0 });
  }
  const legni = (["betulla", "abete", "betulla", "abete", "betulla", "abete"] as const).map((tipo, i) => {
    const k = tela(620, 940);
    const c = contesto(k);
    albero(c, LUCE, tipo, 310, 930, 900, 40 + i * 7);
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = rgba(T.foschia.colore, 0.16);
    c.fillRect(0, 0, 620, 940);
    return k;
  });
  for (const [g, d, h, n] of [
    [18, 3700, 1250, 0], [30, 4300, 1500, 1], [-8, 4600, 1500, 3], [-22, 3600, 1300, 2], [-34, 4400, 1550, 5], [-48, 3900, 1200, 4], [6, 5400, 1500, 1],
    [168, 4700, 1200, 0], [176, 5200, 1350, 4], [104, 5200, 1150, 2], [62, 5600, 1200, 0], [-160, 3500, 1100, 1], [-150, 4200, 1300, 3],
  ]) {
    const a = (g * Math.PI) / 180;
    P.push({ x: Math.sin(a) * d, z: Math.cos(a) * d, h, img: legni[n], molle: 0.012, fase: n });
  }
  return P;
}

const POLLINE = (() => {
  const r = dado(19);
  return Array.from({ length: 150 }, () => [(r() * 2 - 1) * 1500, 40 + r() * 900, (r() * 2 - 1) * 1500, r() * TAU]);
})();
const LUCCICHII = (() => {
  const r = dado(53);
  return Array.from({ length: 900 }, () => {
    const z = (r() * 2 - 1) * 6500;
    return [riva(z) - 60 - 5200 * r() * r(), z, r() * TAU, 14 + r() * 26];
  });
})();

// ------------------------------------------------------------------ dipinge --
let orizzonteDipinto: HTMLCanvasElement | undefined;
let vicino: Tessuto[] | undefined;
let lontano: Tessuto[] | undefined;
let piante: Pianta[] | undefined;
let base: number[] | undefined;
const servizio = new Map<string, C>();
const aServizio = (nome: string, w: number, h: number): C => {
  let c = servizio.get(nome);
  if (!c || c.canvas.width !== w) servizio.set(nome, (c = tela(w, h).getContext("2d", { willReadFrequently: nome === "terra" })!));
  return c;
};

/** Guardando da `giro`, che direzione del mondo c'è a x del quadro. */
const direzione = (o: Obiettivo, x: number) => o.giro + Math.PI - Math.atan((x - 960) / o.lente);
const inStriscia = (a: number) => (((a - INIZIO) / TAU) % 1 + 1) % 1;

function cielo(c: C, o: Obiettivo, su: number): void {
  const S = (orizzonteDipinto ??= dipingiOrizzonte());
  const passo = 16;
  const perRad = PW / TAU;
  for (let x = 0; x < 1920; x += passo) {
    // guardando verso il fondo, la destra del quadro gira all'indietro
    const u0 = inStriscia(direzione(o, x)) * PW;
    const u1 = inStriscia(direzione(o, x + passo)) * PW;
    const largo = (((u0 - u1) % PW) + PW) % PW;
    const t = Math.atan((x + passo / 2 - 960) / o.lente);
    const alto = o.lente / Math.cos(t) / perRad;
    c.save();
    c.beginPath();
    c.rect(x, 0, passo + 0.6, 1080);
    c.clip();
    // l'angolo cresce verso sinistra: la striscia si specchia
    c.translate(x + passo, su);
    c.scale(-passo / largo, alto);
    c.drawImage(S, u1 - 2, 0, largo + 4, PH, -2, -OR, largo + 4, PH);
    if (u1 + largo > PW) c.drawImage(S, 0, 0, largo + 4, PH, PW - u1, -OR, largo + 4, PH);
    c.restore();
  }
}

function suolo(c: C, o: Obiettivo, su: number): void {
  vicino ??= dipingiTerra(4096, 2700, 70000, 62);
  lontano ??= dipingiTerra(2048, 17000, 26000, 420);
  if (!base) {
    const q = contesto(tela(256, 1));
    q.drawImage((orizzonteDipinto ??= dipingiOrizzonte()), 0, OR + 6, PW, 40, 0, 0, 256, 1);
    base = [...q.getImageData(0, 0, 256, 1).data];
  }
  const w = 1120;
  const h = 630;
  const t = aServizio("terra", w, h);
  const I = t.createImageData(w, h);
  const D = I.data;
  const cs = Math.cos(o.giro);
  const sn = Math.sin(o.giro);
  const q = 1920 / w;
  const prende = (M: Tessuto[], x: number, z: number, passo: number, out: number[]): boolean => {
    const m = M[0].m;
    if (Math.abs(x) > m - 8 || Math.abs(z) > m - 8) return false;
    const l = clamp(Math.floor(Math.log2(Math.max(1, (passo * M[0].n) / (2 * m)))), 0, M.length - 1);
    const { px, n } = M[l];
    const fx = ((x + m) / (2 * m)) * n - 0.5;
    const fz = ((z + m) / (2 * m)) * n - 0.5;
    const ix = clamp(fx | 0, 0, n - 2);
    const iz = clamp(fz | 0, 0, n - 2);
    const ax = fx - ix;
    const az = fz - iz;
    const p = (iz * n + ix) * 4;
    const p2 = p + n * 4;
    for (let j = 0; j < 3; j++) out[j] = (px[p + j] * (1 - ax) + px[p + 4 + j] * ax) * (1 - az) + (px[p2 + j] * (1 - ax) + px[p2 + 4 + j] * ax) * az;
    return true;
  };
  const A = [0, 0, 0];
  const B = [0, 0, 0];
  for (let j = Math.max(0, Math.floor(su / q)); j < h; j++) {
    const y = (j + 0.5) * q - su;
    if (y <= 0.5) continue;
    const d = (o.alta * o.lente) / y;
    const zv = o.lontana - d;
    const passo = (d / o.lente) * q;
    const lungo = (passo * d) / o.alta; // di quanto si allunga in profondità
    const aria = 1 - Math.exp(-Math.max(0, d - 1800) / 9000);
    for (let i = 0; i < w; i++) {
      const sx = (i + 0.5) * q;
      const xv = ((sx - 960) * d) / o.lente;
      const x = o.mira[0] + xv * cs + zv * sn;
      const z = o.mira[1] - xv * sn + zv * cs;
      const p = Math.sqrt(passo * lungo);
      const v = clamp((2600 - Math.max(Math.abs(x), Math.abs(z))) / 500);
      const ok = v > 0 && prende(vicino, x, z, p, A);
      if ((!ok || v < 1) && !prende(lontano, clamp(x, -16900, 16900), clamp(z, -16900, 16900), p, B)) continue;
      const b = Math.min(255, (inStriscia(direzione(o, sx)) * 256) | 0) * 4;
      const e = (j * w + i) * 4;
      for (let n = 0; n < 3; n++) {
        const col = ok ? (v < 1 ? lerp(B[n], A[n], v) : A[n]) : B[n];
        D[e + n] = lerp(col, base[b + n], aria);
      }
      D[e + 3] = 255;
    }
  }
  t.putImageData(I, 0, 0);
  c.drawImage(t.canvas, 0, 0, w, h, 0, 0, 1920, 1080);
}

interface Posata {
  p: Pianta;
  x: number;
  y: number;
  k: number;
  d: number;
  /** quante figure le stanno dietro: si dipinge dopo di loro */
  strato: number;
}
function visibili({ o, corpi, massi }: Quadro3D): Posata[] {
  piante ??= semina();
  const V = vista(o);
  const figure = corpi.map((q) => V(q.x, 0, q.z).d);
  const out: Posata[] = [];
  for (const p of piante) {
    const v = V(p.x, 0, p.z);
    if (v.d < 240) continue;
    const alto = p.h * v.k;
    if (alto < 5 || v.x < -alto || v.x > 1920 + alto || v.y - alto > 1090) continue;
    // sotto i corpi l'erba non c'è
    if (p.molle > 0 && corpi.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 0.62 * q.largo)) continue;
    if (massi.some((m) => Math.hypot(p.x - m.x, p.z - m.z) < m.r * 1.12)) continue;
    out.push({ p, ...v, strato: figure.filter((d) => d > v.d).length });
  }
  return out.sort((a, b) => b.d - a.d);
}

function pianta(c: C, { p, x, y, k }: Posata, f: Fotogramma, corpi: Quadro3D["corpi"]): void {
  const t = f.mondo;
  const soffio = p.molle * (0.5 * Math.sin(t * 1.5 + p.x * 0.004 + p.z * 0.003) + 0.35 * Math.sin(t * 2.7 + p.fase) + 0.25);
  // accanto alle zampe l'erba è bassa
  const vicina = p.molle > 0 ? Math.min(1, ...corpi.map((q) => clamp(0.35 + (Math.hypot(p.x - q.x, p.z - q.z) / q.largo - 0.62) * 0.9))) : 1;
  const s = (p.h * k) / p.img.height;
  c.save();
  c.transform(s, 0, -soffio * s, s * vicina, x, y);
  // da troppo vicino si scioglie, invece di passare di colpo
  if (p.h * k > 260 && p.molle > 0.1) c.globalAlpha = clamp(1.6 - (p.h * k) / 430);
  c.drawImage(p.img, -p.img.width / 2, -p.img.height + 3);
  c.restore();
}

/** Un masso, tondo: il fianco, il piano di sopra, e le pennellate ferme sulla pietra che girano con lui. */
function sasso(c: C, m: Masso, { o, sole, corpi }: Quadro3D): void {
  const V = vista(o);
  const r = dado(m.seme);
  const fase = [r() * TAU, r() * TAU, r() * TAU];
  const bordo = (a: number) => 1 + 0.07 * Math.sin(2 * a + fase[0]) + 0.05 * Math.sin(3 * a + fase[1]) + 0.025 * Math.sin(7 * a + fase[2]);
  // di fianco è pancione: più largo a metà, stretto in cima
  const fianco = (a: number, u: number) => {
    const q = m.r * bordo(a) * (1 + 0.16 * Math.sin(Math.PI * Math.min(1, 0.25 + 0.75 * (1 - u))));
    return V(m.x + Math.sin(a) * q, m.h * u, m.z + Math.cos(a) * q);
  };
  const N = 56;
  const giro = (u: number) => Array.from({ length: N }, (_, i) => fianco((i / N) * TAU, u));
  const sagoma = new Forma().gusci([0, 0.25, 0.5, 0.75, 1].flatMap((u) => giro(u).map((q) => [q.x, q.y, 0.01])));
  const sopra = new Forma().poli(giro(1).map((q) => [q.x, q.y]));
  const chiaro = (a: number) => 0.5 + 0.5 * Math.cos(a - sole.giro);
  const pietra = (l: number, u: number) => mix(mix("#5f6a72", "#8f8f84", u), mix("#a8a08c", "#d9cba6", u), l);
  const centro = V(m.x, m.h * 0.5, m.z);
  c.save();
  c.fillStyle = pietra(0.35, 0.4);
  c.fill(sagoma.p);
  c.clip(sagoma.p);
  for (let i = 0; i < 420; i++) {
    const a = r() * TAU;
    const u = r();
    const [largo, col, storto] = [0.1 + 0.16 * r(), r(), (r() - 0.5) * 0.5];
    // guarda verso di noi?
    const f = clamp((Math.cos(a - o.giro) + 0.12) / 0.4);
    if (f <= 0) continue;
    const q = fianco(a, u);
    c.globalAlpha = 0.5 * f;
    c.fillStyle = pietra(clamp(chiaro(a) * 0.9 + 0.12 * u - 0.05), col);
    c.beginPath();
    c.ellipse(q.x, q.y, Math.max(3, m.r * largo * q.k * Math.max(0.25, Math.cos(a - o.giro))), m.h * 0.12 * q.k, storto, 0, TAU);
    c.fill();
  }
  // l'erba gli sta addosso in basso
  c.globalAlpha = 0.45;
  const g = c.createLinearGradient(0, V(m.x, m.h * 0.45, m.z).y, 0, fianco(o.giro, 0).y);
  g.addColorStop(0, "rgba(70,86,58,0)");
  g.addColorStop(1, "rgba(58,74,48,1)");
  c.fillStyle = g;
  c.fillRect(centro.x - 3000, centro.y - 2000, 6000, 4000);
  c.globalAlpha = 1;
  c.fillStyle = "#cfc4a2";
  c.fill(sopra.p);
  c.clip(sopra.p);
  for (let i = 0; i < 260; i++) {
    const a = r() * TAU;
    const d = m.r * 1.1 * Math.sqrt(r());
    const q = V(m.x + Math.sin(a) * d, m.h, m.z + Math.cos(a) * d);
    const muschio = onda(a * 900 + m.seme * 80, d * 9) > 0.55;
    c.globalAlpha = 0.42;
    c.fillStyle = muschio ? mix("#93994f", "#b7b266", r()) : mix("#b9ad8b", "#e6dab6", r());
    const l = m.r * (0.08 + 0.13 * r()) * q.k;
    c.beginPath();
    c.ellipse(q.x, q.y, l, Math.max(2, (l * o.alta) / q.d), 0, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
  // chi ci sta sopra ci fa ombra
  c.globalCompositeOperation = "multiply";
  gettaOmbre(c, corpi, V, sole, m.h);
  c.restore();
}

/** Le ombre: ogni palla del corpo scende a terra lungo i raggi del sole. */
type Corpi = Quadro3D["corpi"];
function gettaOmbre(c: C, corpi: Corpi, V: ReturnType<typeof vista>, sole: Quadro3D["sole"], quota: number): void {
  const w = 640;
  const S = aServizio("ombre", w, 360);
  S.setTransform(1, 0, 0, 1, 0, 0);
  S.clearRect(0, 0, w, 360);
  const g = w / 1920;
  const via = [-Math.sin(sole.giro) * sole.lunga, -Math.cos(sole.giro) * sole.lunga];
  const disco = ([x, y, z, r]: readonly number[], raggio = r): number[][] =>
    Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * TAU;
      const q = V(x + via[0] * (y - quota) + Math.cos(a) * raggio, quota, z + via[1] * (y - quota) + Math.sin(a) * raggio);
      return [q.x * g, q.y * g, 0.01];
    });
  S.filter = "blur(2.2px)";
  S.fillStyle = `rgba(58,52,92,${sole.forza})`;
  const F = new Path2D();
  const alto = (q: readonly number[]) => q[1] + q[3] >= quota;
  for (const { catene } of corpi)
    for (const T of catene)
      for (let L = T.filter(alto), i = 0; i + 1 < L.length; i++) F.addPath(new Forma().gusci([...disco(L[i]), ...disco(L[i + 1])]).p);
  S.fill(F);
  // sotto le zampe, e sotto la pancia, il buio di chi tocca
  S.filter = "blur(4px)";
  S.fillStyle = "rgba(44,40,60,.34)";
  for (const { catene } of corpi)
    for (const L of catene)
      for (const q of L) if (alto(q) && q[1] - quota - q[3] < 14) S.fill(new Forma().poli(disco([q[0], quota, q[2], q[3]], q[3] * 1.12)).p);
  S.filter = "none";
  c.drawImage(S.canvas, 0, 0, 1920, 1080);
}
function ombre(c: C, { o, sole, corpi, massi }: Quadro3D): void {
  const sassi = massi.map((m) => ({ x: m.x, z: m.z, largo: m.r, catene: [[[m.x, 0, m.z, m.r * 1.1], [m.x, m.h * 0.75, m.z, m.r * 0.95]]] as Corpi[0]["catene"] }));
  c.save();
  c.globalCompositeOperation = "multiply";
  gettaOmbre(c, [...corpi, ...sassi], vista(o), sole, 0);
  c.restore();
}
/** Piante e massi di uno strato, dal più lontano. */
function strato(c: C, Q: Quadro3D, f: Fotogramma, P: readonly Posata[]): void {
  const V = vista(Q.o);
  const d = Q.corpi.map((q) => V(q.x, 0, q.z).d);
  const sassi = Q.massi.flatMap((m) => {
    const dm = V(m.x, 0, m.z).d;
    // chi ci sta sopra gli sta sempre davanti
    const sopra = Q.corpi.findIndex((q) => Math.hypot(q.x - m.x, q.z - m.z) < m.r * 1.2);
    const n = d.filter((v) => v > dm).length;
    return (sopra < 0 ? n : Math.min(n, sopra)) === Q.strato && dm > 300 ? [{ m, d: dm }] : [];
  });
  let i = 0;
  for (const s of sassi.sort((a, b) => b.d - a.d)) {
    for (; i < P.length && P[i].d > s.d; i++) pianta(c, P[i], f, Q.corpi);
    sasso(c, s.m, Q);
  }
  for (; i < P.length; i++) pianta(c, P[i], f, Q.corpi);
}

/** Un quadro 1920×1080, qualunque sia la camera di chi chiama. */
function aSchermo(c: C, fai: () => void): void {
  const k = c.canvas.width / 1920;
  c.save();
  c.setTransform(k, 0, 0, k, 0, 0);
  fai();
  c.restore();
}

export function dietro(c: C, Q: Quadro3D | null, f: Fotogramma): void {
  // senza mondo: un fondo unito, per il banco
  if (!Q)
    return aSchermo(c, () => {
      c.fillStyle = "#c9d6c8";
      c.fillRect(0, 0, 1920, 1080);
    });
  const { o } = Q;
  const su = orizzonte(o);
  const V = vista(o);
  const P = visibili(Q).filter((p) => p.strato === 0);
  const fondo = Math.min(...Q.corpi.map((q) => V(q.x, 0, q.z).d)) + 700;
  const lontane = (B: C) => {
    B.fillStyle = "#c9d6c8";
    B.fillRect(0, 0, 1920, 1080);
    cielo(B, o, su);
    suolo(B, o, su);
    B.fillStyle = T.riflesso;
    for (const [x, z, a, l] of LUCCICHII) {
      const v = V(x, 0, z);
      const k = Math.pow(clamp(Math.sin(f.mondo * 1.6 + a)), 2);
      if (v.d < 600 || k < 0.05) continue;
      B.globalAlpha = 0.6 * k;
      B.beginPath();
      B.ellipse(v.x, v.y, Math.max(1.5, l * v.k), Math.max(0.7, l * v.k * 0.1), 0, 0, TAU);
      B.fill();
    }
    B.globalAlpha = 1;
    for (const p of P) if (p.d > fondo) pianta(B, p, f, Q.corpi);
  };
  aSchermo(c, () => {
    if (Q.sfoca > 0.2) {
      const B = aServizio("fondo", 960, 540);
      aSchermo(B, () => lontane(B));
      c.filter = `blur(${(Q.sfoca * c.canvas.width) / 1920}px)`;
      // un filo più grande: la sfocatura non deve scoprire i bordi
      c.drawImage(B.canvas, -8, -4.5, 1936, 1089);
      c.filter = "none";
    } else lontane(c);
    ombre(c, Q);
    strato(c, Q, f, P.filter((p) => p.d <= fondo));
  });
}

export function davanti(c: C, Q: Quadro3D, f: Fotogramma): void {
  const V = vista(Q.o);
  aSchermo(c, () => {
    strato(c, Q, f, visibili(Q).filter((p) => p.strato === Q.strato));
    if (Q.strato < Q.corpi.length) return;
    c.globalCompositeOperation = "screen";
    for (const [x, y, z, a] of POLLINE) {
      const v = V(x + 60 * Math.sin(f.mondo * 0.21 + a), y + 24 * Math.sin(f.mondo * 0.8 + a), z + 60 * Math.cos(f.mondo * 0.17 + a));
      if (v.d < 400) continue;
      c.fillStyle = `rgba(255,238,180,${0.35 + 0.3 * Math.sin(f.mondo * 1.7 + a)})`;
      c.beginPath();
      c.arc(v.x, v.y, 2.6 * v.k, 0, TAU);
      c.fill();
    }
  });
}
