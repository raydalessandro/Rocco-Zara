// cartoni/cel/motore/terreno.ts — il disegno del peso: l'ombra che si posa, il terreno che cede, il
// colore del luogo addosso a chi ci sta. I dati li prepara peso.ts; chi chiama è il palco.

import type { Appoggio, Luce, Orma, Suolo } from "./contratti";
import { TAU, clamp, lerp, liscio, mix, rgba } from "./numeri";

type C = CanvasRenderingContext2D;

/** Quanto è schiacciata a terra una cosa tonda, vista dalla camera. */
export const PIANO = 0.36;
/** L'ombra portata di una luce che non ne dice una sua. */
const PORTATA = { lunga: 0.5, forza: 0.3, morbida: 0.5 };
export const portata = (l: Luce): NonNullable<Luce["portata"]> => l.portata ?? PORTATA;

/** Il colore che l'ombra moltiplica sul terreno: freddo, e un poco della luce di adesso. */
export const coloreOmbra = (l: Luce): string => mix("#475063", l.ombra, 0.14);

/** Un colore moltiplicato per un altro. */
export const perColore = (a: string, b: string): string =>
  `#${[1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) * parseInt(b.slice(i, i + 2), 16)) / 255).toString(16).padStart(2, "0")).join("")}`;

// ------------------------------------------------------------ dove poggia --
/**
 * Le zampe di chi non le dichiara: i punti più bassi della sagoma. `px` è una tela letta riga per riga,
 * larga w e alta h; i risultati sono in pixel di quella tela. Tutto pesato: niente salti tra un fotogramma e l'altro.
 */
export function piediDallaSagoma(px: Uint8ClampedArray, w: number, h: number): { appoggi: Appoggio[]; alto: number } {
  const giu = new Float32Array(w).fill(-1);
  let fondo = -1;
  let cima = h;
  for (let x = 0; x < w; x++) {
    for (let y = h - 1; y >= 0; y--) {
      const a = px[(y * w + x) * 4 + 3];
      if (a < 24) continue;
      giu[x] = y + a / 255;
      break;
    }
    if (giu[x] < 0) continue;
    fondo = Math.max(fondo, giu[x]);
    for (let y = 0; y < cima; y++)
      if (px[(y * w + x) * 4 + 3] > 24) {
        cima = y;
        break;
      }
  }
  // una sagoma tagliata dal bordo basso non dice dove sono le zampe
  if (fondo < 0 || fondo >= h - 0.01) return { appoggi: [], alto: Math.max(0, fondo - cima) };
  const alto = fondo - cima;
  const fascia = Math.max(2, alto * 0.09);
  const appoggi: Appoggio[] = [];
  let [sx, sy, sp, picco] = [0, 0, 0, 0];
  for (let x = 0; x <= w; x++) {
    const p = x < w && giu[x] >= 0 ? liscio(clamp(1 - (fondo - giu[x]) / fascia)) : 0;
    if (p > 0) {
      sx += p * x;
      sy += p * giu[x];
      sp += p;
      picco = Math.max(picco, p);
    } else if (sp > 0) {
      appoggi.push({ x: sx / sp + 0.5, y: sy / sp, r: sp / 2, carico: picco });
      sx = sy = sp = picco = 0;
    }
  }
  return { appoggi, alto };
}

// -------------------------------------------------------------- le ombre --
/** L'ombra di contatto: stretta e scura dove la zampa tocca, larga e chiara quando si alza. */
export function contatto(c: C, q: Appoggio): void {
  const k = clamp(q.carico);
  if (k <= 0.02) return;
  for (const [largo, forza] of [
    [lerp(1.5, 1.75, k), 0.42],
    [1.12, 0.75],
  ]) {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    const f = forza * k * (0.35 + 0.65 * k);
    g.addColorStop(0, `rgba(0,0,0,${f})`);
    g.addColorStop(0.55, `rgba(0,0,0,${f * 0.8})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.save();
    c.translate(q.x, q.y - q.r * 0.06);
    c.scale(q.r * largo, q.r * largo * PIANO);
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
}

/** La penombra sotto la pancia: lega le zampe tra loro e all'ombra portata. */
export function sottoIlCorpo(c: C, piedi: readonly Appoggio[]): void {
  const su = piedi.filter((q) => q.carico > 0.02);
  if (su.length < 2) return;
  const peso = su.reduce((s, q) => s + q.carico * q.r, 0);
  const media = (f: (q: Appoggio) => number) => su.reduce((s, q) => s + f(q) * q.carico * q.r, 0) / peso;
  const [x, y, r] = [media((q) => q.x), media((q) => q.y), media((q) => q.r)];
  const lungo = Math.sqrt(media((q) => (q.x - x) ** 2)) * 1.9 + r;
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, "rgba(0,0,0,.46)");
  g.addColorStop(0.6, "rgba(0,0,0,.32)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.save();
  c.translate(x, y);
  c.scale(lungo, Math.min(lungo * 0.4, r * 1.25));
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

// ------------------------------------------------------- il suolo che cede --
export const comeCede = (s: Suolo): { tipo: Suolo["tipo"]; cede: number } => ({
  tipo: s.tipo,
  cede: clamp(s.cede ?? { duro: 0, erba: 0, sabbia: 0.35, fango: 0.6, neve: 0.8, acqua: 0.5 }[s.tipo]),
});
const conforma = (t: Suolo["tipo"]) => t === "neve" || t === "fango" || t === "sabbia";

const ellisse = (c: C, x: number, y: number, a: number, b: number, da = 0, fino = TAU) => {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.1, a), Math.max(0.1, b), 0, da, fino);
};

/** Un'impronta: una conca morbida, più scura dalla parte del sole, con l'orlo di là che prende luce. */
export function orma(c: C, o: Orma, s: Suolo, suolo: string, luce: Luce): void {
  const { tipo, cede } = comeCede(s);
  if (!conforma(tipo) || cede <= 0) return;
  const chiaro = mix(suolo, "#ffffff", tipo === "fango" ? 0.22 : 0.7);
  const buio = mix(suolo, tipo === "fango" ? "#2c2a30" : "#5b6d9c", tipo === "fango" ? 0.5 : 0.42);
  const macchia = (dx: number, dy: number, largo: number, colore: string, forza: number, pieno: number) => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, rgba(colore, forza));
    g.addColorStop(pieno, rgba(colore, forza * 0.9));
    g.addColorStop(1, rgba(colore, 0));
    c.save();
    c.translate(o.x + dx * o.r, o.y + dy * o.r);
    c.scale(o.r * largo, o.r * largo * 0.32);
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  };
  const l = luce.lato;
  macchia(-l * 0.1, 0.07, 1.12, chiaro, 0.75 * cede, 0.72);
  macchia(0, 0, 0.92, buio, 0.35 + 0.4 * cede, 0.6);
  macchia(-l * 0.12, 0.05, 0.6, mix(buio, suolo, 0.55), 0.6 * cede, 0.4);
}

/** Quello che sta dietro la zampa: la conca che si apre, o i cerchi nell'acqua. */
export function sotto(c: C, q: Appoggio, s: Suolo, suolo: string, luce: Luce, t: number, fase: number): void {
  const { tipo, cede } = comeCede(s);
  if (q.carico <= 0.05) return;
  if (conforma(tipo)) {
    c.save();
    c.globalAlpha = clamp(q.carico * 1.4);
    orma(c, { x: q.x, y: q.y - q.r * 0.04, r: q.r * 1.3 }, s, suolo, luce);
    c.restore();
  } else if (tipo === "acqua") {
    c.save();
    c.strokeStyle = "#ffffff";
    for (let i = 0; i < 3; i++) {
      const u = (((t * 0.55 + fase + i / 3) % 1) + 1) % 1;
      c.globalAlpha = 0.42 * q.carico * Math.sin(Math.PI * Math.min(1, u * 1.6 + 0.25)) * (1 - u);
      c.lineWidth = lerp(5, 1.5, u);
      ellisse(c, q.x, q.y, q.r * lerp(1.1, 2.7, u), q.r * lerp(1.1, 2.7, u) * PIANO);
      c.stroke();
    }
    c.restore();
  }
}

/** Quello che copre la zampa davanti: l'orlo che si alza dove il peso affonda. */
export function sopra(c: C, q: Appoggio, s: Suolo, suolo: string, luce: Luce): void {
  const { tipo, cede } = comeCede(s);
  if (cede <= 0 || !(conforma(tipo) || tipo === "acqua")) return;
  const k = cede * clamp(q.carico);
  if (k <= 0.03) return;
  const a = q.r * 1.12;
  const su = Math.min(q.r * 0.42, 34) * k; // quanto della zampa sparisce; una pancia larga non affonda di più
  const y = q.y + q.r * 0.1;
  const giu = a * 0.26;
  const chiaro = mix(suolo, "#ffffff", tipo === "fango" ? 0.12 : tipo === "acqua" ? 0.3 : 0.45);
  // davanti si perde nel terreno: si vede solo l'orlo, non una toppa
  const g = c.createLinearGradient(0, y - su, 0, y + giu);
  g.addColorStop(0, chiaro);
  g.addColorStop(0.4, suolo);
  g.addColorStop(1, rgba(suolo, 0));
  c.save();
  c.globalAlpha = tipo === "acqua" ? 0.72 : 1;
  c.fillStyle = g;
  // un labbro irregolare, che muore ai lati
  c.beginPath();
  c.moveTo(q.x - a, y);
  const n = 22;
  for (let i = 1; i < n; i++) {
    const u = i / n;
    const v = Math.sin(Math.PI * u);
    const grumi = Math.sin(u * 17 + q.r) * 0.16 + Math.sin(u * 37 + q.r * 2) * 0.1;
    c.lineTo(q.x - a + 2 * a * u, y - su * Math.pow(v, 0.8) * (0.76 + grumi));
  }
  c.lineTo(q.x + a, y);
  c.ellipse(q.x, y, a, giu, 0, 0, Math.PI);
  c.closePath();
  c.fill();
  c.restore();
}

// ------------------------------------------------- il luogo addosso a lui --
/** I colori del luogo, letti una volta sola da uno strato dipinto: x e y da 0 a 1. */
export class Colori {
  constructor(
    private readonly px: Uint8ClampedArray,
    private readonly w: number,
    private readonly h: number,
  ) {}
  /** Il colore attorno a un punto, o `null` se lì lo strato è vuoto. Continuo: non salta mentre si cammina. */
  a(u: number, v: number): string | null {
    const x = clamp(u * this.w - 0.5, 0, this.w - 1);
    const y = clamp(v * this.h - 0.5, 0, this.h - 1);
    const s = [0, 0, 0, 0];
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const X = Math.min(this.w - 1, Math.floor(x) + i);
      const Y = Math.min(this.h - 1, Math.floor(y) + j);
      const k = (i ? x % 1 : 1 - (x % 1)) * (j ? y % 1 : 1 - (y % 1));
      const o = (Y * this.w + X) * 4;
      const al = (this.px[o + 3] / 255) * k;
      for (let q = 0; q < 3; q++) s[q] += this.px[o + q] * al;
      s[3] += al;
    }
    if (s[3] < 0.2) return null;
    return `#${[0, 1, 2].map((q) => Math.round(s[q] / s[3]).toString(16).padStart(2, "0")).join("")}`;
  }
}
