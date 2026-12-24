// Il molo delle conche: un'impalcatura di pali e assi sull'acqua, fatta a pezzi (ep05).
// Intero, rotto e rifatto sono lo stesso elenco di pezzi in posizioni diverse; l'inserto `crollo`
// li porta dall'una all'altra, e agli estremi combacia con i luoghi dipinti.

import type { Fotogramma, Luogo, NomeLuce, Penna, Strato } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { type P, TAU, clamp, dado, lerp, liscio, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { aria } from "../../../attrezzi/mondo/tempesta";
import { assiVive, palo, passerella, trave } from "../../vespro/comune/legni";
import { cesta, rotolo } from "./banchi";
import type { Citta } from "./citta";
import { acquaDiConca, dietroLaConca, specchio } from "./conche";
import { lastrico, muro } from "./pietra";
import { type Salto, salto, saltoVivo } from "./salti";

type C = CanvasRenderingContext2D;
export const MW = 5200;
export const MH = 1800;
/** Il piano su cui si cammina, e l'acqua sotto. La banchina di pietra va da 0 a `riva`. */
export const MOLO = { riva: 1240, da: 1200, a: 4240, y: 1262, piedi: 1236, acqua: 1460 } as const;
/** Il palo maestro, in piedi: Rocco ci appoggia la fronte. Il suo piede e la cima. */
export const MAESTRO = { x: 2760, cima: 40, piede: 1470, g: 104 } as const;
/** Il muretto della banchina: ci si siede sopra (ep05 s16). */
export const MURETTO = { da: 120, a: 900, cima: 1046, base: 1176 } as const;
/** Dove sta Rocco nell'acqua bassa, a molo caduto (ep05 s14). */
export const ACQUA_BASSA = { x: 3180, y: 1520 } as const;

export interface Pezzo {
  /** il riquadro nel mondo, a molo intero */
  x: number;
  y: number;
  w: number;
  h: number;
  /** il perno, attorno a cui cade */
  px: number;
  py: number;
  /** dove finisce: spostamento, giro, e quanto resta fuori dall'acqua */
  dx: number;
  dy: number;
  giro: number;
  linea: number;
  /** quando parte, 0…1 della caduta */
  quando: number;
  dipingi(c: C, l: NomeLuce, r: () => number, nuovo: boolean): void;
}
function corde(c: C, l: NomeLuce, x: number, y: number, g: number, r: () => number): void {
  const t = tono(l);
  for (let i = 0; i < 6; i++)
    for (const [col, w, d] of [["#5f4a30", 10, 0], ["#d9b983", 6, -2]] as const) {
      c.strokeStyle = t(mix(col, "#f0d9a6", r() * 0.2));
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x - g / 2 - 3, y + i * 10 + d + 5);
      c.quadraticCurveTo(x, y + i * 10 + d + 10, x + g / 2 + 3, y + i * 10 + d - 3);
      c.stroke();
    }
}
/** Un palo del molo da vicino: il tondo, e la vena del legno. */
export function fusto(c: C, l: NomeLuce, x: number, cima: number, piede: number, g: number, r: () => number, nuovo = false): void {
  palo(c, l, x, cima, piede, g, r);
  for (let i = 0; i < 46; i++) pennellata(c, x + (r() - 0.5) * g * 0.8, lerp(cima + 40, piede - 40, r()), 120 + r() * 90, g * 0.07, Math.PI / 2, tono(l)(mix(nuovo ? "#a07d58" : "#5f4c3e", "#d8b88a", r())), r, 0.42);
}
const N = 9;
const L = (MOLO.a - MOLO.da) / N;
const GIU = assiVive(MOLO.da, MOLO.a, L * 0.5, 2511);
export const PEZZI: readonly Pezzo[] = (() => {
  const r = dado(2501);
  const out: Pezzo[] = [];
  const alto = (x: number, cima: number, g: number, quando: number, dx: number, giro: number, linea: number, dy = 20): void => {
    out.push({
      x: x - g, y: cima - 30, w: g * 2, h: MOLO.acqua - cima + 40, px: x, py: MOLO.acqua, dx, dy, giro, linea, quando,
      dipingi(c, l, q, nuovo) {
        fusto(c, l, x, cima, MOLO.acqua, g, q, nuovo);
        for (const y of [500, 850]) if (y > cima + 60) corde(c, l, x, y - 30, g, q);
      },
    });
  };
  const legno = (a: P, b: P, g: number, quando: number, dx: number, dy: number, giro: number): void => {
    const [x0, x1, y0, y1] = [Math.min(a[0], b[0]) - g, Math.max(a[0], b[0]) + g, Math.min(a[1], b[1]) - g, Math.max(a[1], b[1]) + g];
    out.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, px: (a[0] + b[0]) / 2, py: (a[1] + b[1]) / 2, dx, dy, giro, linea: MOLO.acqua + 40, quando, dipingi: (c, l, q, nuovo) => trave(c, l, a, b, g, nuovo ? 0.72 : 0.56, q) });
  };
  // l'impalcatura dietro
  legno([1700, 470], [3640, 470], 40, 0.62, 330, 1010, 0.06);
  legno([1700, 830], [3640, 830], 40, 0.4, -120, 700, -0.09);
  legno([1740, 820], [2700, 480], 26, 0.3, 420, 900, 0.5);
  legno([3600, 820], [2820, 480], 26, 0.5, 260, 960, -0.42);
  alto(1700, 330, 60, 0.5, 60, 1.38, MOLO.acqua + 10);
  alto(3640, 330, 60, 0.18, 40, 1.2, MOLO.acqua + 20);
  // il piano, a campate
  for (let i = 0; i < N; i++) {
    const [a, b] = [MOLO.da + i * L, MOLO.da + (i + 1) * L];
    const resta = i === 0;
    const m = Math.abs(i - 5) / 5;
    out.push({
      x: a - 30, y: MOLO.y - 110, w: L + 60, h: MOLO.acqua - MOLO.y + 130, px: (a + b) / 2, py: MOLO.y,
      dx: resta ? 0 : (r() - 0.5) * 70 + (i > 5 ? 60 : -20), dy: resta ? 0 : 130 + r() * 50, giro: resta ? 0.02 : (r() < 0.5 ? -1 : 1) * (0.1 + r() * 0.3), linea: MOLO.acqua + (r() - 0.4) * 34, quando: 0.12 + m * 0.62,
      dipingi: (c, l) => passerella(c, l, { da: a, a: b + 0.5, y: MOLO.y, acqua: MOLO.acqua, seme: 2511 + i, fondo: 86, passo: L * 0.5, giu: GIU }),
    });
  }
  // il palo maestro: l'ultimo, si corica verso la banchina
  alto(MAESTRO.x, MAESTRO.cima, MAESTRO.g, 0.7, -40, -1.5, MOLO.acqua + 60, -14);
  return out;
})();

const tele = new Map<string, HTMLCanvasElement>();
function tel(l: NomeLuce, i: number, nuovo: boolean): HTMLCanvasElement {
  const id = `${l} ${i} ${nuovo}`;
  let k = tele.get(id);
  if (!k) {
    const p = PEZZI[i];
    k = tela(p.w, p.h);
    const c = contesto(k);
    c.translate(-p.x, -p.y);
    p.dipingi(c, l, dado(2531 + i), nuovo);
    tele.set(id, k);
  }
  return k;
}
/** Quanto è caduto il pezzo `i`: si inclina tutto, ci pensa, poi scende uno alla volta. */
export function caduta(i: number, u: number): { giu: number; piega: number } {
  const via = 0.42 + PEZZI[i].quando * 0.4;
  const q = clamp((u - via) / 0.17);
  return { giu: q * q * (3 - 2 * q), piega: liscio(clamp(u / 0.26)) };
}
/** Disegna il molo caduto di `u` (0 intero, 1 rotto). `fatti`: quanti pezzi ci sono già, 0…1 (per il cantiere). */
export function dipingiMolo(c: C, l: NomeLuce, u: number, nuovo = false, fatti = 1): void {
  const t = tono(l);
  const n = PEZZI.length;
  // nel cantiere il palo maestro c'è da subito: è quello che Rocco tiene
  const quanti = Math.round(fatti * (n - 1));
  for (let i = 0; i < n; i++) {
    if (i < n - 1 && i >= quanti) continue;
    const p = PEZZI[i];
    const { giu, piega } = caduta(i, u);
    const resta = p.dy === 0;
    const s = resta ? 0 : piega * 0.045 * (1 - giu);
    c.save();
    const linea = lerp(MH, p.linea, clamp(giu * 1.6 - 0.6));
    c.beginPath();
    c.rect(-4000, -2000, 14000, linea + 2000);
    c.clip();
    c.translate(p.px + p.dx * giu + s * (MOLO.acqua - p.py), p.py + p.dy * giu);
    c.rotate(p.giro * giu + s);
    c.translate(-p.px, -p.py);
    c.drawImage(tel(l, i, nuovo), p.x, p.y);
    c.restore();
  }
  if (u >= 1) {
    // dove il legno esce dall'acqua, un filo chiaro
    c.strokeStyle = mix(t("#eef6f4"), TAVOLOZZE[l].riflesso, 0.4);
    const r = dado(2541);
    for (let i = 0; i < 60; i++) {
      c.globalAlpha = 0.5;
      c.lineWidth = 2 + r() * 3;
      c.beginPath();
      c.ellipse(1700 + r() * 2700, MOLO.acqua - 10 + r() * 60, 40 + r() * 60, 5 + r() * 5, 0, 0.2, 2.6);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
}
/** Gli spruzzi e gli anelli dei pezzi che toccano l'acqua, durante la caduta. `t`: secondi. */
export function spruzzi({ c }: Penna, f: Fotogramma, u: number, durata: number): void {
  const T = TAVOLOZZE[f.fondale];
  const bianco = mix("#f4f9f8", T.riflesso, 0.35);
  PEZZI.forEach((p, i) => {
    if (p.dy === 0) return;
    const via = 0.42 + p.quando * 0.4 + 0.12;
    const q = (u - via) * durata;
    if (q < 0 || q > 3) return;
    const r = dado(2551 + i);
    const x = p.px + p.dx + (p.h > 500 ? Math.sin(p.giro) * p.h * 0.5 : 0);
    const L = Math.max(160, Math.min(900, p.h > 500 ? p.h * 0.7 : p.w));
    c.save();
    for (let j = 0; j < 26; j++) {
      const u0 = r() * 2 - 1;
      const v = 160 + r() * 330;
      const g = q * 1.1 - r() * 0.15;
      const y = MOLO.acqua - v * g + 300 * g * g;
      if (g < 0 || y > MOLO.acqua + 10) continue;
      c.globalAlpha = 0.75 * clamp(1.6 - g);
      c.fillStyle = bianco;
      c.beginPath();
      c.ellipse(x + u0 * (L / 2 + 90 * g), y, 5 + r() * 9, 7 + r() * 12, 0, 0, TAU);
      c.fill();
    }
    for (let j = 0; j < 3; j++) {
      const g = q - j * 0.35;
      if (g <= 0) continue;
      c.globalAlpha = 0.55 * clamp(1 - g / 2.6);
      c.strokeStyle = bianco;
      c.lineWidth = 6;
      c.beginPath();
      c.ellipse(x, MOLO.acqua + 14, L * 0.5 + g * 170, 16 + g * 26, 0, 0, TAU);
      c.stroke();
    }
    c.restore();
  });
}

const CITTA: Citta = {
  seme: 2561,
  fondo: 1190,
  gradoni: [
    { y: 420, da: 1700, a: 3500, vasca: 2560, mezza: 100, casa: 104 },
    { y: 590, da: 1300, a: 3900, vasca: 2690, mezza: 140, casa: 130 },
    { y: 790, da: 900, a: 4300, vasca: 2560, mezza: 190, casa: 156 },
  ],
  torri: [[2100, 0, 90, 280], [3300, 1, 96, 290]],
};
const BOCCHE: readonly Salto[] = [
  { x: 1960, w: 150, y0: 1040, y1: 1196, seme: 2571 },
  { x: 3960, w: 190, y0: 1032, y1: 1196, seme: 2573 },
];

export function creaMolo(o: { id: string; stato: "intero" | "rotto" | "nuovo" | "vuoto" }): Luogo {
  const fine = o.stato === "rotto" ? MOLO.da + L : MOLO.a;
  const S = specchio({ w: MW, or: 1212, fondo: 1800, seme: 2581 });
  const conca: Strato = {
    id: "conca",
    p: 1,
    dipingi(l) {
      const k = tela(MW, MH);
      const c = contesto(k);
      // il muro in fondo alla conca, con le bocche
      muro(c, l, { da: 0, a: MW, alto: () => 1000, fondo: 1200, corso: 44, seme: 2585, vecchio: 0.5, bagnato: (x, y) => clamp((y - 1110) / 60) + clamp(1.3 - Math.min(...BOCCHE.map((b) => Math.abs(x - b.x))) / 170) });
      lastrico(c, l, { da: 0, a: MW, alto: () => 984, fondo: 1006, seme: 2587, prima: 12, ultima: 18 });
      acquaDiConca(c, l, { da: 0, a: MW, or: 1194, fondo: MH, seme: 2589 });
      for (const b of BOCCHE) salto(c, l, b);
      if (o.stato !== "vuoto") dipingiMolo(c, l, o.stato === "rotto" ? 1 : 0, o.stato === "nuovo");
      // la banchina di pietra, a sinistra
      const g = c.createLinearGradient(MOLO.riva, 0, MOLO.riva + 90, 0);
      g.addColorStop(0, "rgba(28,40,48,.5)");
      g.addColorStop(1, "rgba(28,40,48,0)");
      c.fillStyle = g;
      c.fillRect(MOLO.riva, 1300, 90, 500);
      muro(c, l, { da: -40, a: MOLO.riva, alto: () => 1290, fondo: 1560, corso: 62, seme: 2591, vecchio: 0.5, bagnato: (_, y) => clamp((y - 1390) / 60) });
      acquaVicinaAlMuro(c, l);
      lastrico(c, l, { da: -40, a: MOLO.riva + 12, alto: () => 1150, fondo: 1306, seme: 2593, prima: 26, ultima: 52 });
      muro(c, l, { da: MURETTO.da, a: MURETTO.a, alto: () => MURETTO.cima, fondo: MURETTO.base, corso: 48, seme: 2595, vecchio: 0.8 });
      lastrico(c, l, { da: MURETTO.da - 14, a: MURETTO.a + 14, alto: () => MURETTO.cima - 10, fondo: MURETTO.cima + 20, seme: 2597, prima: 30, ultima: 30 });
      c.fillStyle = "rgba(42,40,50,.3)";
      c.fillRect(MURETTO.da, MURETTO.base, MURETTO.a - MURETTO.da, 16);
      if (o.stato === "intero" || o.stato === "nuovo") {
        rotolo(c, l, 1090, 1196, 170, 2599);
        for (const [x, y, w] of [[1010, 1180, 130], [960, 1196, 120]] as const) cesta(c, l, x, y, w, 2601 + x);
      }
      if (o.stato === "rotto") cesta(c, l, 1040, 1196, 130, 2603);
      return k;
    },
    vivo(pn, f) {
      // l'acqua si muove solo dove non c'è legno né pietra: le increspature stanno basse
      pn.c.save();
      pn.c.beginPath();
      pn.c.rect(MOLO.riva + 10, 1500, MW, 400);
      if (o.stato === "vuoto") pn.c.rect(MOLO.riva + 10, 1206, MW, 300);
      else {
        pn.c.rect(MOLO.a + 40, 1206, MW, 300);
        pn.c.rect(MOLO.riva + 10, 1206, MW, -20 + (o.stato === "rotto" ? 90 : 0));
      }
      pn.c.clip();
      S(pn, f);
      pn.c.restore();
      // `piena`: quanto si aprono le bocche (il cambio dell'acqua, ep05 s12)
      const p = f.meteo.piena ?? 0;
      for (const b of BOCCHE) if (o.stato === "vuoto" || b.x > MOLO.a - 400 || b.x < 2200) saltoVivo(pn, f, { ...b, forza: 0.7 + 0.3 * p, w: b.w * (1 + 0.4 * p) });
    },
  };
  return {
    id: o.id,
    misura: { w: MW, h: MH, cx: 2700, cy: 900, z0: 0.66, zMin: 0.61 },
    terra: (x) => (x < MOLO.riva ? 1240 : x < fine ? MOLO.piedi + GIU(x) : MOLO.piedi),
    // la banchina di pietra, poi le assi: tutte, o la prima campata sola. In `vuoto` le assi le mette l'inserto `crollo`, e ci si cammina
    tratti: [{ da: -1e5, a: MOLO.riva }, { da: MOLO.riva, a: fine - 12 }],
    orlo: (x) => (x < MOLO.riva ? 1306 : MOLO.y + (x < fine ? GIU(x) : 0)),
    strati: [...dietroLaConca({ w: MW, h: MH, seme: 9, citta: CITTA }), conca],
    aria,
  };
}
/** La stessa acqua di prima, ridata sotto al muro della banchina: combacia al pixel. */
function acquaVicinaAlMuro(c: C, l: NomeLuce): void {
  c.save();
  c.beginPath();
  c.rect(0, 1540, MOLO.riva + 1, 300);
  c.clip();
  acquaDiConca(c, l, { da: 0, a: MW, or: 1194, fondo: MH, seme: 2589 });
  c.restore();
}
