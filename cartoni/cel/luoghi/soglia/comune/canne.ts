// Il canneto: ogni canna ha stelo, foglie e pannocchia, e si muove col vento.

import type { Fotogramma, NomeLuce, Penna } from "../../../motore/contratti";
import { TAU, clamp, dado, lerp, mix, rgba } from "../../../motore/numeri";
import { tono, TAVOLOZZE } from "./tavolozza";
import { piega, tempoAria } from "./vento";

export interface Canneto {
  da: number;
  a: number;
  /** dove è piantata la fila dietro e quella davanti */
  y: readonly [number, number];
  /** altezza minima e massima */
  h: readonly [number, number];
  n: number;
  seme: number;
  /** 0…1: quanto è fitto in x (per diradare verso il bordo) */
  fitto?(x: number): number;
  /** quanto sono alte in x, 0…1 (a cespi: una siepe tutta pari non esiste) */
  alte?(x: number): number;
  /** si specchia nell'acqua fino a questa profondità (px) */
  specchio?: number;
}
interface Canna {
  x: number;
  y: number;
  h: number;
  w: number;
  a: number;
  fase: number;
  v: number;
  foglie: number[][];
  piuma: number;
  col: string;
  luce: string;
  scura: string;
}
const piantati = new Map<string, Canna[]>();
function pianta(K: Canneto, luce: NomeLuce): Canna[] {
  const chiave = `${K.seme}/${luce}`;
  let L = piantati.get(chiave);
  if (L) return L;
  const r = dado(K.seme);
  const t = tono(luce);
  L = [];
  for (let i = 0; i < K.n; i++) {
    const x = lerp(K.da, K.a, r());
    const v = r();
    const vivo = r();
    const base = mix(mix("#8a7a3e", "#c79a4c", r()), "#6f8a45", r() * 0.6);
    const h = lerp(K.h[0], K.h[1], r()) * (0.82 + 0.18 * v) * (K.alte?.(x) ?? 1);
    const foglie = Array.from({ length: 3 + ((r() * 3) | 0) }, () => [0.2 + r() * 0.55, r() < 0.5 ? -1 : 1, 0.24 + r() * 0.22, 0.5 + r() * 0.6]);
    const piuma = r() < 0.62 ? 0.7 + r() * 0.6 : 0;
    if (K.fitto && vivo > K.fitto(x)) continue;
    const buio = lerp(0.42, 0, v);
    L.push({
      x,
      y: lerp(K.y[0], K.y[1], v),
      h,
      w: 3.4 + 2.6 * v + r() * 1.4,
      a: (r() - 0.5) * 0.16,
      fase: r() * TAU,
      v,
      foglie,
      piuma,
      col: t(mix(base, "#3d4a35", buio)),
      luce: t(mix(mix(base, "#f0cf86", 0.5), "#3d4a35", buio)),
      scura: t(mix(base, "#33402f", 0.45 + buio * 0.6)),
    });
  }
  L.sort((p, q) => p.y - q.y);
  piantati.set(chiave, L);
  return L;
}

/** Il folto dietro le canne: una massa scura dipinta una volta, così tra gli steli non si vede il vuoto. */
export function folto(c: CanvasRenderingContext2D, luce: NomeLuce, K: Canneto): void {
  const r = dado(K.seme + 7);
  const t = tono(luce);
  c.save();
  c.lineCap = "round";
  for (let i = 0; i < K.n * 7; i++) {
    const x = lerp(K.da, K.a, r());
    if (r() > (K.fitto?.(x) ?? 1) * 1.1) continue;
    const y = lerp(K.y[0] - 10, K.y[1], r());
    const h = K.h[0] * (K.alte?.(x) ?? 1) * (0.35 + r() * 0.95);
    const a = (r() - 0.5) * 0.22;
    c.globalAlpha = 0.5;
    c.strokeStyle = t(mix(mix("#4d5634", "#7f7a42", r()), "#a9924e", r() * 0.35));
    c.lineWidth = 3 + r() * 5;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + a * h * 0.2, y - h * 0.6, x + a * h, y - h);
    c.stroke();
  }
  c.restore();
}

/** Quanto si allargano le canne quando qualcuno ci passa. */
const LARGO: Record<string, number> = { rocco: 380, zara: 150 };

export function canneto({ c }: Penna, f: Fotogramma, K: Canneto): void {
  const t = tempoAria(f);
  const { vento, verso } = f.meteo;
  const { lato } = TAVOLOZZE[f.fondale];
  const L = pianta(K, f.fondale);
  const hw = 960 / f.camera.z + 260;
  const chi = f.attori.map((a) => [a.x, (LARGO[a.chi] ?? 60) * (a.scala ?? 1)]);

  const una = (e: Canna, giu: boolean) => {
    let a = e.a + piega(e.x, e.y, t * 0.8, verso, vento, e.fase) * 0.42;
    for (const [x, R] of chi) {
      const d = (e.x - x) / R;
      if (Math.abs(d) < 1) a += (d >= 0 ? 1 : -1) * (1 - Math.abs(d)) * 0.5 * (K.y[1] - K.y[0] > 0 ? 1 : 0);
    }
    a = clamp(a, -1.2, 1.2);
    const s = giu ? -0.8 : 1;
    // lo stelo come arco: più piega verso la cima
    const p = (u: number): [number, number] => {
      const b = a * u * u;
      const onda = giu ? Math.sin(t * 2.2 + u * 9 + e.fase) * 5 * u : 0;
      return [e.x + Math.sin(b) * e.h * u + onda, e.y - Math.cos(b) * e.h * u * s];
    };
    const [x1, y1] = p(0.5);
    const [x2, y2] = p(1);
    const cx = 2 * x1 - (e.x + x2) / 2;
    const cy = 2 * y1 - (e.y + y2) / 2;
    c.strokeStyle = e.col;
    c.lineWidth = e.w;
    c.beginPath();
    c.moveTo(e.x, e.y);
    c.quadraticCurveTo(cx, cy, x2, y2);
    c.stroke();
    if (!giu) {
      c.strokeStyle = e.luce;
      c.lineWidth = e.w * 0.36;
      c.beginPath();
      c.moveTo(e.x + e.w * 0.25 * lato, e.y);
      c.quadraticCurveTo(cx + e.w * 0.25 * lato, cy, x2 + e.w * 0.2 * lato, y2);
      c.stroke();
    }
    for (const [u, lt, L, cade] of e.foglie) {
      const [fx, fy] = p(u);
      const l = e.h * L;
      const d = lt * (1 - vento * 0.6) + verso * vento * 1.1;
      const tx = fx + d * l * 0.75;
      const ty = fy - (0.75 - cade * 0.75 - vento * 0.25 + Math.sin(t * 2 + e.fase + u * 7) * 0.05) * l * s;
      const mx = fx + d * l * 0.34;
      const my = fy - l * 0.5 * s;
      c.fillStyle = lt * lato > 0 ? e.luce : e.scura;
      c.beginPath();
      c.moveTo(fx, fy);
      c.quadraticCurveTo(mx - 3, my - 4, tx, ty);
      c.quadraticCurveTo(mx + 3, my + 7, fx, fy + 6);
      c.fill();
    }
    if (e.piuma) {
      // la pannocchia: un ciuffo che pende dalla parte del vento
      const b = a + (verso * (0.35 + vento * 0.6) + e.a * 3) * 0.7;
      const l = 62 * e.piuma;
      for (let j = 0; j < 6; j++) {
        const u = j / 5;
        const q = b * 0.75 + (u - 0.45) * 0.42;
        const w0 = l * (0.5 + 0.5 * (1 - Math.abs(u - 0.5) * 1.6));
        c.strokeStyle = giu ? e.scura : j % 3 === 0 ? e.scura : j % 3 === 1 ? e.luce : e.col;
        c.lineWidth = 5 * e.piuma;
        c.beginPath();
        c.moveTo(x2 - Math.sin(a) * 8 * u, y2 + 10 * u * s);
        c.quadraticCurveTo(x2 + Math.sin(q * 0.5) * w0 * 0.6, y2 - Math.cos(q * 0.5) * w0 * 0.6 * s, x2 + Math.sin(q * 1.35) * w0, y2 - Math.cos(q * 1.35) * w0 * s);
        c.stroke();
      }
    }
  };

  c.save();
  c.lineCap = "round";
  const vedo = L.filter((e) => Math.abs(e.x - f.camera.x) < hw);
  if (K.specchio) {
    c.save();
    c.beginPath();
    c.rect(K.da - 300, K.y[0], K.a - K.da + 600, K.specchio);
    c.clip();
    c.globalAlpha = 0.34;
    for (const e of vedo) una(e, true);
    c.restore();
  }
  for (const e of vedo) una(e, false);
  c.restore();
  if (K.specchio) {
    // al piede l'acqua sale tra gli steli
    const g = c.createLinearGradient(0, K.y[0] - 34, 0, K.y[1] + 20);
    const col = TAVOLOZZE[f.fondale].acqua[1][1];
    g.addColorStop(0, rgba(col, 0));
    g.addColorStop(0.65, rgba(col, 0.35));
    g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g;
    c.fillRect(K.da, K.y[0] - 34, K.a - K.da, K.y[1] - K.y[0] + 54);
  }
}
