// La piena (ep04): la stessa acqua, più alta. Un lenzuolo d'acqua torbida che sale davanti a
// quello che è dipinto, la schiuma dove incontra le cose, le strisce della corrente.

import type { Fotogramma, NomeLuce, Penna } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { TAU, clamp, dado, lerp, mix } from "../../../motore/numeri";
import { pennellata, sfuma } from "../../../motore/pittura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { tempoAria } from "../../../attrezzi/mondo/vento";
import { acquaVespro } from "./acqua";

type C = CanvasRenderingContext2D;
const TW = 2600;
const TH = 700;
const teli = new Map<NomeLuce, HTMLCanvasElement>();
function telo(luce: NomeLuce): HTMLCanvasElement {
  let k = teli.get(luce);
  if (!k) {
    k = tela(TW, TH);
    const c = contesto(k);
    const r = dado(901);
    const S = acquaVespro(luce);
    const fango = tono(luce)("#7d7257");
    const at = (v: number) => mix(sfuma(S, lerp(0.42, 1, v)), fango, 0.34);
    const g = c.createLinearGradient(0, 0, 0, TH);
    for (const v of [0, 0.35, 0.7, 1]) g.addColorStop(v, at(v));
    c.fillStyle = g;
    c.fillRect(0, 0, TW, TH);
    for (let i = 0; i < 4200; i++) {
      const v = r();
      const x = r() * TW;
      const l = 90 + r() * 200;
      const col = mix(at(v), r() < 0.3 ? TAVOLOZZE[luce].riflesso : tono(luce)("#4b4c48"), r() * 0.3);
      // si ripete di lato: la corrente lo fa scorrere
      for (const q of x < l ? [0, TW] : x > TW - l ? [0, -TW] : [0]) pennellata(c, x + q, v * TH, l, 5 + v * 15, (r() - 0.5) * 0.08, col, r, 0.36);
    }
    teli.set(luce, k);
  }
  return k;
}

export interface Piena {
  da: number;
  a: number;
  /** la quota dell'acqua adesso */
  y: number;
  /** fin dove riempire */
  fondo: number;
  /** px al secondo; il segno è il verso */
  corrente: number;
  /** quanto si vede (0 = niente) */
  forza: number;
}
/** Il lenzuolo d'acqua: pieno da `y` in giù. */
export function lenzuolo({ c }: Penna, f: Fotogramma, o: Piena): void {
  if (o.forza <= 0) return;
  const k = telo(f.fondale);
  const t = tempoAria(f);
  const giro = (((t * o.corrente) % TW) + TW) % TW;
  c.save();
  c.globalAlpha = clamp(o.forza);
  c.beginPath();
  // il filo dell'acqua non è una riga: gonfia e si abbassa
  c.moveTo(o.da, o.fondo);
  for (let x = o.da; x <= o.a; x += 26) c.lineTo(x, o.y + Math.sin(x * 0.011 - t * 1.6) * 5 + Math.sin(x * 0.027 + t * 2.3) * 3);
  c.lineTo(o.a, o.fondo);
  c.closePath();
  c.clip();
  for (let x = o.da - TW + giro; x < o.a; x += TW) c.drawImage(k, x, o.y - 12, TW, Math.max(TH, o.fondo - o.y + 14));
  strisce(c, f, o, t);
  c.restore();
}
/** Le strisce chiare della corrente. */
function strisce(c: C, f: Fotogramma, o: Piena, t: number): void {
  const r = dado(907);
  const L = o.a - o.da + 600;
  c.lineCap = "round";
  c.strokeStyle = TAVOLOZZE[f.fondale].riflesso;
  const n = Math.round(L / 34);
  for (let i = 0; i < n; i++) {
    const v = Math.pow(r(), 1.2);
    const l = (40 + 130 * v) * (0.5 + r());
    const u = (((r() * L + t * o.corrente * (0.9 + 0.9 * v)) % L) + L) % L;
    const x = o.da - 300 + u;
    const y = o.y + 12 + v * (o.fondo - o.y);
    c.globalAlpha = o.forza * (0.12 + 0.24 * r()) * clamp(Math.min(u, L - u) / 200);
    c.lineWidth = 1.6 + 3.4 * v;
    c.beginPath();
    c.moveTo(x - l, y);
    c.quadraticCurveTo(x, y + Math.sin(t * 2 + i) * 6, x + l, y + 3);
    c.stroke();
  }
}
/** La schiuma attorno a qualcosa che sta nell'acqua: un collare che si muove, e la coda a valle. */
export function schiuma({ c }: Penna, f: Fotogramma, o: { x: number; y: number; w: number; corrente: number; forza: number; seme: number }): void {
  if (o.forza <= 0) return;
  const t = tempoAria(f);
  const r = dado(o.seme);
  c.save();
  c.fillStyle = mix(TAVOLOZZE[f.fondale].riflesso, "#ffffff", 0.35);
  const n = Math.round(o.w / 7);
  for (let i = 0; i < n; i++) {
    const u = r();
    const fase = r() * TAU;
    const onda = 0.5 + 0.5 * Math.sin(t * (1.6 + r() * 2) + fase);
    const a = Math.PI * u;
    c.globalAlpha = o.forza * (0.25 + 0.55 * onda);
    c.beginPath();
    c.ellipse(o.x - Math.cos(a) * (o.w / 2 + 8) + Math.sin(t * 2 + fase) * 4, o.y + Math.sin(a) * o.w * 0.06 + r() * 8, 6 + 13 * r(), 2.4 + 3.6 * onda, 0, 0, TAU);
    c.fill();
  }
  const v = Math.sign(o.corrente);
  if (v)
    for (let i = 0; i < n * 0.8; i++) {
      const dura = 1.6 + r() * 1.6;
      const u = ((t + r() * 9) % dura) / dura;
      c.globalAlpha = o.forza * 0.5 * (1 - u) * clamp(u * 6);
      c.beginPath();
      c.ellipse(o.x + v * (o.w * 0.45 + u * o.w * 0.9), o.y + 4 + (r() - 0.3) * (14 + u * 40), 7 + 16 * (1 - u) * r(), 2.6, 0, 0, TAU);
      c.fill();
    }
  c.restore();
}
