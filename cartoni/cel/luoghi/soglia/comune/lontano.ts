// Quello che si vede dalla collina: a sinistra i monti del lago e l'acqua, a destra l'Aperto.

import type { Fotogramma, NomeLuce, Penna } from "../../../motore/contratti";
import { contesto, pennino, tela } from "../../../motore/inchiostro";
import { type P, TAU, clamp, curva, dado, lerp, liscio, mix, rgba } from "../../../motore/numeri";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { type Specchio, acquaViva, bordo, nebbia } from "../../../attrezzi/mondo/lago";
import { acqua, bosco, cresta, foschia, pianura } from "../../../attrezzi/mondo/natura";
import { tempoAria } from "../../../attrezzi/mondo/vento";

/** La riva dove l'acqua tocca l'Aperto, dall'orizzonte a qui (x relativa, y sotto l'orizzonte). */
const RIVA: P[] = [[0, 0], [-90, 22], [-175, 44], [-115, 78], [-210, 112], [-320, 150], [-280, 205], [-380, 260], [-450, 430]];

export interface Vista {
  w: number;
  h: number;
  or: number;
  /** dove finisce il lago sull'orizzonte (0 = niente lago, w = niente pianura) */
  riva: number;
  /** sull'acqua lontana, i «mille luccichii» (vedi `Specchio`) */
  mille?: number;
}
const linea = (V: Vista) => curva(RIVA.map(([x, y]) => [V.riva + x, V.or + y]), 8);

/** Le mandrie: sassi in cammino, lontanissimi. */
export function mandrie({ c }: Penna, f: Fotogramma, o: { x: number; largo: number; or: number; quante: number; s?: number }): void {
  if (f.fuoco === "figure") return;
  const r = dado(83);
  const t = tempoAria(f);
  const col = tono(f.fondale)("#6a5c58");
  const s = o.s ?? 1;
  c.save();
  for (let i = 0; i < o.quante; i++) {
    const g = (r() * 3) | 0;
    const v = Math.pow(r(), 1.3);
    // camminano piano, e quando escono da una parte rientrano dall'altra
    const u = ((g + 0.2 + r() * 0.6) / 3 - (t * (1.2 + v) * 0.9 * s) / o.largo) % 1;
    const x = o.x + (u < 0 ? u + 1 : u) * o.largo;
    const y = o.or + 12 + v * 34 * s + Math.sin(t * 2.2 + i * 1.7) * 0.5;
    const R = (4.5 + v * 5.5) * s;
    c.fillStyle = rgba(mix(col, TAVOLOZZE[f.fondale].foschia.colore, 0.4 - v * 0.25), 0.85);
    c.beginPath();
    c.ellipse(x, y, R, R * 0.55, 0, 0, TAU);
    c.ellipse(x - R * 0.95, y + R * 0.05, R * 0.36, R * 0.3, 0, 0, TAU);
    c.fill();
    c.fillRect(x - R * 0.7, y, R * 0.2, R * 0.95);
    c.fillRect(x + R * 0.5, y, R * 0.2, R * 0.95);
  }
  c.restore();
}

/** Ombre di nuvole che camminano sulla pianura: `da` è la sponda, e svaniscono prima di toccarla. */
export function ombreDiNuvole({ c }: Penna, f: Fotogramma, o: { da: number; a: number; or: number; fondo: number }): void {
  const luce = f.fondale;
  if (luce !== "giorno" && luce !== "tardoPomeriggio") return;
  const r = dado(29 + f.cielo);
  const t = tempoAria(f);
  c.save();
  c.globalCompositeOperation = "multiply";
  for (let i = 0; i < 6; i++) {
    const v = 0.05 + 0.75 * Math.pow(r(), 1.4);
    // il giro finisce ben fuori quadro a destra, dove l'ombra può ricominciare senza che si veda
    const L = o.a - o.da + 750;
    const x = o.da + ((((r() * L + t * (3 + 14 * v) * f.meteo.verso) % L) + L) % L);
    const W = 150 + 420 * v * (0.6 + r());
    const forza = liscio((x - W - o.da) / 260);
    if (forza <= 0) continue;
    c.save();
    c.globalAlpha = forza;
    c.translate(x, o.or + v * (o.fondo - o.or));
    c.scale(W, 7 + 46 * v);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "rgba(150,150,170,.5)");
    g.addColorStop(0.6, "rgba(150,150,170,.38)");
    g.addColorStop(1, "rgba(150,150,170,0)");
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  c.restore();
}

/** Monti a sinistra, lago, sponda col bosco, e l'Aperto a destra. */
export function dipingiLontano(luce: NomeLuce, V: Vista): HTMLCanvasElement {
  const { w, h, or, riva } = V;
  const k = tela(w, h);
  const c = contesto(k);
  const t = tono(luce);
  const r = dado(31);
  const q = (pts: [number, number][]) => pts.map(([x, y]) => [riva + x, or - y] as P);
  const lungo = Math.max(1, (riva + 20) / 1530);
  // tre quinte di monti: finiscono dietro l'orizzonte dell'Aperto
  // se il lago è più lungo la catena continua, con cime ogni volta un po' diverse
  const D = (pts: [number, number][]) => {
    const giro = pts.filter(([a]) => a < -300);
    const passo = giro[giro.length - 1][0] - giro[0][0] + 170;
    const prima: [number, number][] = [];
    for (let n = Math.ceil(lungo) + 1; n >= 1; n--) giro.forEach(([a, b], i) => prima.push([a - n * passo + Math.sin(n * 7 + i * 3) * 40, b * (0.82 + 0.34 * Math.abs(Math.sin(n * 2.3 + i * 1.9)))]));
    return q([...prima.filter(([a]) => a > -riva - 400), ...pts]);
  };
  cresta(c, luce, { pts: D([[-1530, 170], [-1380, 262], [-1240, 206], [-1080, 330], [-960, 250], [-800, 286], [-640, 196], [-470, 214], [-260, 96], [-40, 48], [220, 4]]), y0: or + 6, ombra: "#8fb0c4", sole: "#bccfd3", n: 1500 * lungo, w: 34, seme: 3 });
  cresta(c, luce, { pts: D([[-1530, 200], [-1330, 150], [-1150, 190], [-980, 120], [-790, 158], [-560, 74], [-330, 60], [-120, 18], [60, 2]]), y0: or + 10, ombra: "#6d9aa6", sole: "#9dbcb2", n: 1300 * lungo, w: 30, seme: 5 });
  // le colline azzurre in fondo all'Aperto
  cresta(c, luce, { pts: [[riva - 260, or + 2], [riva + 200, or - 14], [riva + 520, or - 34], [riva + 900, or - 22], [riva + 1300, or - 40], [Math.max(w, riva + 1400) + 60, or - 18]], y0: or + 8, ombra: "#a9bcc4", sole: "#c8d0c6", n: 500, w: 30, seme: 9 });

  const RV = linea(V);
  if (riva > 0) {
    c.save();
    c.beginPath();
    c.moveTo(-10, or);
    RV.forEach((p) => c.lineTo(p[0], p[1]));
    c.lineTo(riva - 450, h);
    c.lineTo(-10, h);
    c.closePath();
    c.clip();
    acqua(c, luce, { da: -10, a: riva + 10, or, fondo: Math.min(h, or + 640), seme: 13, sponda: "#5f8f94" });
    c.restore();
    // la sponda di là: bosco basso, più fitto verso sinistra
    const alza = (a: number) => (xx: number) => a * clamp(1 - (xx - riva + 1530 * lungo) / (1150 * lungo)) * (0.75 + 0.25 * Math.sin(xx * 0.011) + 0.15 * Math.sin(xx * 0.037));
    bosco(c, luce, { da: -20, a: riva - 420, y: () => or + 26, h: alza(96), seme: 1 });
    bosco(c, luce, { da: -20, a: riva - 900, y: (xx) => or + 66 - (xx - 0) * 0.02, h: alza(120), seme: 3, scala: 1.3 });
  }
  if (riva < w) {
    c.save();
    c.beginPath();
    c.moveTo(riva - 450, h);
    [...RV].reverse().forEach((p) => c.lineTo(p[0], p[1]));
    c.lineTo(w, or - 3);
    c.lineTo(w, h);
    c.closePath();
    c.clip();
    pianura(c, luce, { da: riva - 460, a: w, or: or - 3, fondo: or + 520, seme: 21 });
    c.fillStyle = t("#c0a250");
    c.fillRect(riva - 460, or + 515, w, h);
    c.restore();
  }
  if (riva > 0 && riva < w)
    // canne e spiaggetta, così acqua ed erba si toccano davvero
    for (let i = 0; i < 1700; i++) {
      const p = RV[(r() * RV.length) | 0];
      const v = clamp((p[1] - or) / 260);
      const y = p[1] + (r() - 0.5) * (8 + v * 30);
      const xx = p[0] + (r() - 0.45) * (30 + v * 150);
      c.globalAlpha = 0.85;
      c.fillStyle = t(mix(r() < 0.5 ? "#7f9b52" : "#c9ab55", "#f3dc98", r() * 0.4));
      const a = (6 + v * 26) * (0.5 + r());
      c.fill(pennino([[xx, y], [xx + (r() - 0.5) * 4, y - a * 0.55], [xx + (r() - 0.3) * (6 + v * 14), y - a]], 1.5 + v * 2.6, [0.7, 0])!);
      c.globalAlpha = 1;
    }
  foschia(c, luce, w, or);
  // la scia del sole basso sull'acqua
  const T = TAVOLOZZE[luce];
  if (T.sole && T.lato < 0 && riva > 0)
    for (let i = 0; i < 260; i++) {
      const v = Math.pow(r(), 1.3);
      const sx = riva * 0.42;
      c.globalAlpha = 0.5 * (1 - v * 0.6);
      c.fillStyle = T.sole.colore;
      c.beginPath();
      c.ellipse(sx + (r() - 0.5) * (60 + v * 260), or + 6 + v * 330, 8 + v * 34, 1 + v * 3, 0, 0, TAU);
      c.fill();
      c.globalAlpha = 1;
    }
  return k;
}

/** L'acqua, la nebbia sul lago, le mandrie. */
export function lontanoVivo(V: Vista): (pn: Penna, f: Fotogramma) => void {
  const RV = linea(V);
  const S: Specchio = { or: V.or, fondo: V.or + 420, da: () => 0, a: bordo(RV, 1), seme: 17 + V.riva, n: Math.round(clamp(V.riva / 1500, 0, 3) * 300), mille: V.mille };
  return (pn, f) => {
    if (V.riva > 0) {
      acquaViva(pn, f, S);
      nebbia(pn, f, { da: -200, a: Math.min(V.w, V.riva + 160), y: V.or + 70, h: 90, seme: 7 });
      nebbia(pn, f, { da: -200, a: Math.min(V.w, V.riva + 60), y: V.or + 10, h: 46, seme: 9, forza: 0.8 });
    }
    if (V.riva < V.w) {
      ombreDiNuvole(pn, f, { da: V.riva > 0 ? V.riva : -1000, a: V.w, or: V.or, fondo: V.or + 300 });
      if (f.fondale !== "notteTempesta") mandrie(pn, f, { x: lerp(V.riva, V.w, 0.25), largo: (V.w - V.riva) * 0.55, or: V.or, quante: 18 });
    }
  };
}
