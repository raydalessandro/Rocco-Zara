// Le cose dipinte una volta sola che più luoghi hanno in comune: creste, acqua, bosco,
// pianura, prato, massi, alberi. I colori si scrivono com'è di giorno e passano da `tono`.

import type { NomeLuce } from "../../../motore/contratti";
import { pennino } from "../../../motore/inchiostro";
import { type P, TAU, clamp, curva, dado, lerp, liscio, mix, rgba } from "../../../motore/numeri";
import { pennellata, sfuma } from "../../../motore/pittura";
import { TAVOLOZZE, tono } from "./tavolozza";

type C = CanvasRenderingContext2D;
export type Quota = (x: number) => number;

/** Una quota che segue i punti dati. */
export function profilo(pts: readonly P[]): Quota {
  const Q = curva(pts, 20);
  return (x) => {
    if (x <= Q[0][0]) return Q[0][1];
    for (let i = 1; i < Q.length; i++)
      if (Q[i][0] >= x) return lerp(Q[i - 1][1], Q[i][1], (x - Q[i - 1][0]) / (Q[i][0] - Q[i - 1][0] || 1));
    return Q[Q.length - 1][1];
  };
}
/** Ritaglia tutto quello che sta sotto una quota (e lo riempie). */
export function sotto(c: C, da: number, a: number, alto: Quota, fondo: number, col: string): void {
  c.beginPath();
  c.moveTo(da, fondo);
  for (let x = da; x <= a; x += 14) c.lineTo(x, alto(x));
  c.lineTo(a, alto(a));
  c.lineTo(a, fondo);
  c.closePath();
  c.fillStyle = col;
  c.fill();
}

/** Un monte lontano: due pendii, uno in luce e uno no. */
export function cresta(c: C, luce: NomeLuce, o: { pts: readonly P[]; y0: number; ombra: string; sole: string; n: number; w: number; seme: number }): void {
  const t = tono(luce);
  const { lato, foschia } = TAVOLOZZE[luce];
  const alt = profilo(o.pts);
  const x0 = o.pts[0][0];
  const x1 = o.pts[o.pts.length - 1][0];
  const r = dado(o.seme);
  c.save();
  sotto(c, x0, x1, alt, o.y0, t(o.ombra));
  c.clip();
  for (let i = 0; i < o.n; i++) {
    const x = lerp(x0, x1, r());
    const a = alt(x);
    const y = a + r() * (o.y0 - a);
    const v = (y - a) / (o.y0 - a + 1);
    // il pendio, e dei costoni che scendono di traverso
    const sl = (alt(x + 14) - alt(x - 14)) / 28;
    const costone = Math.sin((x + (y - a) * 0.9 * Math.sign(sl || 1)) * 0.024 + o.seme);
    const inSole = clamp(0.5 + sl * lato * 1.3 + costone * 0.4);
    const col = mix(t(mix(o.ombra, o.sole, inSole)), foschia.colore, clamp(v * 0.55) * foschia.forza);
    pennellata(c, x, y, o.w * (1 + r()), o.w * 0.4, Math.atan(sl) + (r() - 0.5) * 0.8, col, r, 0.5);
  }
  c.restore();
}

/** Una striscia di chiome lontane, più alte dove `h` lo dice. */
export function bosco(c: C, luce: NomeLuce, o: { da: number; a: number; y: Quota; h: Quota; seme: number; fitto?: number; scala?: number }): void {
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  const r = dado(o.seme);
  const s = o.scala ?? 1;
  const alberi: number[][] = [];
  for (let i = 0; i < ((o.a - o.da) / (9 * s)) * (o.fitto ?? 1); i++) {
    const x = lerp(o.da, o.a, r());
    alberi.push([x, o.y(x) + (r() - 0.5) * 8 * s, o.h(x) * (0.35 + Math.pow(r(), 1.6) * 0.85), r()]);
  }
  alberi.sort((a, b) => a[1] - b[1]);
  for (const [x, y, h, k] of alberi) {
    if (h < 4) continue;
    const abete = k < 0.45;
    const L = abete ? h * 0.26 : h * 0.55 + 6 * s;
    const n = Math.round(10 + h * 0.16);
    for (let i = 0; i < n; i++) {
      const v = i / n; // dal basso in alto
      const larg = abete ? 1 - v : Math.sqrt(Math.max(0, 1 - Math.pow(v * 2 - 0.9, 2) * 0.7));
      const dx = (r() * 2 - 1) * L * larg;
      const sole = clamp(0.35 + (dx * lato) / (L * 1.6) + v * 0.35 + (r() - 0.5) * 0.3);
      const col = mix(mix(abete ? "#2f5750" : "#3f6a4c", abete ? "#5d8a62" : "#a3b463", sole), "#d9c46c", sole > 0.8 && !abete ? 0.3 : 0);
      pennellata(c, x + dx, y - v * h - (abete ? 0 : h * 0.12), 13 * s + L * 0.3, 7 * s, abete ? dx * 0.02 + (r() - 0.5) * 0.4 : r() * TAU, t(col), r, 0.72);
    }
  }
}

/** Uno specchio d'acqua che va dall'orizzonte a qui: si dipinge dentro un ritaglio già fatto. */
export function acqua(c: C, luce: NomeLuce, o: { da: number; a: number; or: number; fondo: number; seme: number; sponda?: string }): void {
  const T = TAVOLOZZE[luce];
  const r = dado(o.seme);
  const H = o.fondo - o.or;
  for (let y = o.or; y < o.fondo; y += 6) {
    c.fillStyle = sfuma(T.acqua, clamp((y - o.or) / (H * 0.8)));
    c.fillRect(o.da, y, o.a - o.da, 7);
  }
  const n = ((o.a - o.da) * H) / 230;
  for (let i = 0; i < n; i++) {
    const v = Math.pow(r(), 1.4);
    const y = o.or + v * H;
    const chiara = r() < 0.24;
    pennellata(
      c,
      lerp(o.da, o.a, r()),
      y,
      60 + r() * (90 + v * 160),
      3 + v * 16 + r() * 4,
      0,
      mix(sfuma(T.acqua, clamp(v * 1.25 + (r() - 0.5) * 0.12)), chiara ? T.riflesso : tono(luce)("#4f8296"), r() * 0.32),
      r,
      0.45,
    );
  }
  // il riflesso scuro della sponda lontana
  if (o.sponda)
    for (let i = 0; i < (o.a - o.da) * 0.4; i++)
      pennellata(c, lerp(o.da, o.a, r()), o.or + 6 + Math.pow(r(), 2) * H * 0.22, 40 + r() * 60, 5, 0, tono(luce)(mix(o.sponda, "#486f78", r())), r, 0.28);
}

/** L'Aperto: erba corta fino in fondo all'aria, a fasce larghe. Dentro un ritaglio già fatto. */
export function pianura(c: C, luce: NomeLuce, o: { da: number; a: number; or: number; fondo: number; seme: number }): void {
  const t = tono(luce);
  const r = dado(o.seme);
  const H = o.fondo - o.or;
  const n = ((o.a - o.da) * H) / 170;
  const fascia = (x: number, v: number) => Math.sin(Math.log(v + 0.03) * 7 + x * 0.0011 + o.seme) + Math.sin(Math.log(v + 0.05) * 13 - x * 0.0007) * 0.6;
  c.fillStyle = t("#d9bb66");
  c.fillRect(o.da, o.or, o.a - o.da, H);
  for (let i = 0; i < n; i++) {
    const v = Math.pow(r(), 1.7);
    const x = lerp(o.da, o.a, r());
    const f = fascia(x, v);
    let col = mix("#f6dc98", "#c9a94f", clamp(v * 1.5));
    col = mix(col, f > 0.5 ? "#94a352" : f < -0.6 ? "#b98f48" : "#fff0bc", clamp(Math.abs(f) * 0.3 + r() * 0.12));
    pennellata(c, x, o.or + v * H, 40 + v * 190 * (0.5 + r()), 2.5 + v * 20, (r() - 0.5) * 0.05, t(col), r, 0.5);
  }
}

/** La foschia sull'orizzonte: solo sopra quello che è già dipinto. */
export function foschia(c: C, luce: NomeLuce, w: number, or: number, su = 120, giu = 110): void {
  const { colore, forza } = TAVOLOZZE[luce].foschia;
  const g = c.createLinearGradient(0, or - su, 0, or + giu);
  g.addColorStop(0, rgba(colore, 0));
  g.addColorStop(su / (su + giu), rgba(colore, forza));
  g.addColorStop(1, rgba(colore, 0));
  c.save();
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = g;
  c.fillRect(0, or - su, w, su + giu);
  c.restore();
}

// ------------------------------------------------------------------- prato --
/**
 * Il colore del prato in un punto: lo usano il fondale e l'erba che si muove, così
 * l'uno continua nell'altra. `v`: 0 in cima al pendio, 1 in fondo al quadro.
 */
export type ColorePrato = (x: number, y: number, v: number) => string;

export interface MantoErba {
  w: number;
  h: number;
  alto: Quota;
  colore: ColorePrato;
  seme: number;
}
export function stendiErba(c: C, P: MantoErba): void {
  const r = dado(P.seme);
  sotto(c, 0, P.w, P.alto, P.h, P.colore(P.w / 2, P.alto(P.w / 2) + 200, 0.4));
  c.save();
  c.clip();
  const area = P.w * (P.h - P.alto(P.w / 2));
  const Q: number[][] = [];
  for (let i = 0; i < area / 150; i++) Q.push([r() * P.w, Math.pow(r(), 1.1)]);
  Q.sort((a, b) => a[1] - b[1]);
  for (const [x, v] of Q) {
    const a = P.alto(x);
    const y = a + v * (P.h - a);
    const sl = (P.alto(x + 30) - P.alto(x - 30)) / 60;
    // pennellate corte e un po' in piedi: è già erba, non una moquette
    const su = r() < 0.45;
    pennellata(c, x, y, su ? 16 + v * 34 : 40 + v * 80, su ? 6 + v * 9 : 8 + v * 15, su ? -Math.PI / 2 + 0.25 + (r() - 0.5) * 0.9 : Math.atan(sl) + (r() - 0.5) * 0.4, mix(P.colore(x, y, v), r() < 0.5 ? "#f2e08c" : "#2c4a30", r() * 0.13), r, 0.46);
  }
  c.restore();
  // l'orlo del pendio: fili corti contro il cielo, sennò il prato sembra ritagliato
  for (let i = 0; i < P.w * 0.55; i++) {
    const x = r() * P.w;
    const y = P.alto(x) + 5;
    const h = 7 + r() * 13;
    const f = pennino([[x, y], [x + 1 + r() * 3, y - h * 0.6], [x + 3 + r() * 6, y - h]], 2.4, [0.8, 0])!;
    c.globalAlpha = 0.85;
    c.fillStyle = mix(P.colore(x, y, 0), "#f4e79c", r() * 0.35);
    c.fill(f);
  }
  c.globalAlpha = 1;
}

// ------------------------------------------------------------------- massi --
export interface Masso {
  x: number;
  y: number;
  w: number;
  h: number;
  seme: number;
  /** muschio, 0…1 */
  muschio?: number;
  /** bagnato, 0…1: più scuro, con la luce che striscia sopra */
  bagnato?: number;
  /** contorno a mano: punti da −1…1 in larghezza e 0…1 in altezza */
  sagoma?: readonly P[];
}
export function masso(c: C, luce: NomeLuce, m: Masso): void {
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  const q = dado(m.seme);
  const { x, y, w, h } = m;
  let P: number[][] = [];
  if (m.sagoma) P = m.sagoma.map(([a, b]) => [x + a * w, y - b * h]);
  else
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i / 8) * Math.PI;
      P.push([x + Math.cos(a) * w * (0.9 + q() * 0.16), y + Math.sin(a) * h * (0.82 + q() * 0.3)]);
    }
  const f = new Path2D();
  // di roccia: spigoli smussati, non palloncini
  curva(P, 3).forEach((p, i) => (i ? f.lineTo(p[0], p[1]) : f.moveTo(p[0], p[1])));
  f.closePath();
  const b = m.bagnato ?? 0;
  c.save();
  c.translate(x - w * 0.2 * lato, y + 2);
  c.scale(w * 1.3, h * 0.13 + 12);
  const og = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  og.addColorStop(0, "rgba(46,54,44,.5)");
  og.addColorStop(0.7, "rgba(46,54,44,.38)");
  og.addColorStop(1, "rgba(46,54,44,0)");
  c.fillStyle = og;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
  c.fillStyle = t(mix("#8d8d86", "#666a70", b));
  c.fill(f);
  c.save();
  c.clip(f);
  // facce piane: ogni punto prende la luce della faccia più vicina
  const facce = Array.from({ length: Math.round(5 + w / 60) }, () => [x + (q() * 2 - 1) * w, y - q() * h, (q() - 0.5) * 0.7, (q() - 0.5) * 1.2]);
  const n = Math.round((w * h) / 34);
  const g = clamp(w / 160, 0.7, 1.7);
  for (let i = 0; i < n; i++) {
    const px = x + (q() * 2 - 1) * w * 1.05;
    const py = y - q() * h * 1.12;
    let F = facce[0];
    let dm = 1e12;
    for (const k of facce) {
      const d = (k[0] - px) ** 2 + ((k[1] - py) * 1.3) ** 2;
      if (d < dm) [dm, F] = [d, k];
    }
    const l = ((px - x) / w) * 0.4 * lato + ((y - py) / h) * 0.72 + F[2];
    const col = l > 0.62 ? mix("#e2d6b4", "#c4bda6", q()) : l > 0.3 ? mix("#a3a096", "#8d8d88", q()) : mix("#7b7e80", "#565c66", clamp(0.5 - l));
    pennellata(c, px, py, (18 + q() * 26) * g, 8 * g, F[3] + (q() - 0.5) * 0.4, t(mix(col, "#4c525c", b * 0.45)), q, 0.55);
  }
  for (let i = 0; i < w * 0.3 * (m.muschio ?? 0.6); i++)
    pennellata(c, x + (q() * 2 - 1) * w * 0.85, y - h * (0.45 + q() * 0.55), 22 * g, 8 * g, (q() - 0.5) * 0.9, t(mix("#8a9a4c", "#6b8142", q())), q, 0.5);
  // crepe
  for (let i = 0; i < 2 + w / 130; i++) {
    const F = facce[(q() * facce.length) | 0];
    const L = h * (0.2 + q() * 0.3);
    const a = 0.9 + q() * 1.3;
    const cr = pennino(curva([[F[0], F[1]], [F[0] + Math.cos(a) * L * 0.5 + 6, F[1] + Math.sin(a) * L * 0.5], [F[0] + Math.cos(a) * L, F[1] + Math.sin(a) * L]], 4), 2.6 * g, [0.2, 0])!;
    c.fillStyle = t("#4d525a");
    c.globalAlpha = 0.55;
    c.fill(cr);
    c.globalAlpha = 1;
  }
  if (b > 0)
    for (let i = 0; i < w * 0.12 * b; i++) pennellata(c, x + (q() * 2 - 1) * w * 0.8, y - h * (0.6 + q() * 0.4), 26 * g, 3, (q() - 0.5) * 0.3, TAVOLOZZE[luce].riflesso, q, 0.4);
  c.restore();
}
/** Vero dove un masso copre il prato: lì l'erba viva non si semina, sennò gli cresce davanti. */
export const sottoI = (massi: readonly Masso[]) => (x: number, y: number): boolean => massi.some((m) => Math.abs(x - m.x) < m.w * 0.96 && y < m.y + 2 && y > m.y - m.h);
/** L'erba al piede di un masso: senza, sembra appoggiato lì. */
export function alPiede(c: C, m: Masso, colore: ColorePrato, h = 34): void {
  const r = dado(m.seme + 400);
  for (let i = 0; i < m.w * 0.9; i++) {
    const x = m.x + (r() * 2 - 1) * m.w * 1.12;
    const y = m.y + 3 + r() * 14;
    const l = h * (0.35 + r() * 0.75);
    const a = (r() - 0.45) * 0.9;
    c.globalAlpha = 0.92;
    c.fillStyle = mix(colore(x, y, 0.15), r() < 0.5 ? "#f2e79a" : "#2f4f2e", r() * 0.3);
    c.fill(pennino(curva([[x, y], [x + Math.sin(a * 0.4) * l * 0.55, y - l * 0.55], [x + Math.sin(a) * l, y - Math.cos(a) * l]], 4), 3.6, [0.9, 0])!);
  }
  c.globalAlpha = 1;
}

// ------------------------------------------------------------------ alberi --
/** Un ramo che si dirama: legno nudo. Restituisce le punte. */
export function legno(c: C, col: (sole: number) => string, da: P, ang: number, lungo: number, w: number, r: () => number, piani: number, lato = 1): number[][] {
  const punte: number[][] = [];
  const giu = (x: number, y: number, a: number, L: number, g: number, n: number) => {
    const b = a + (r() - 0.5) * 0.5;
    const x1 = x + Math.cos(a) * L * 0.5;
    const y1 = y + Math.sin(a) * L * 0.5;
    const x2 = x1 + Math.cos(b) * L * 0.5;
    const y2 = y1 + Math.sin(b) * L * 0.5;
    const Q = curva([[x, y], [x1, y1], [x2, y2]], 6);
    const fine = n > 0 ? 0.62 : 0.12;
    c.fillStyle = col(0.15);
    c.fill(pennino(Q, (u) => g * lerp(1, fine, u), [1, 1])!);
    c.fillStyle = col(0.85);
    c.fill(pennino(Q.map((p) => [p[0] + g * 0.2 * lato, p[1] - g * 0.12]), (u) => g * 0.34 * lerp(1, fine, u), [0.6, 0.4])!);
    if (n <= 0) {
      punte.push([x2, y2]);
      return;
    }
    const rami = r() < 0.35 ? 3 : 2;
    for (let i = 0; i < rami; i++) giu(x2, y2, b + (i - (rami - 1) / 2) * (0.55 + r() * 0.35) + (r() - 0.5) * 0.25, L * (0.62 + r() * 0.2), g * fine * 0.9, n - 1);
  };
  giu(da[0], da[1], ang, lungo, w, piani);
  return punte;
}

/** Una betulla o un abete a mezza distanza. `s` ≈ altezza in px. */
export function albero(c: C, luce: NomeLuce, tipo: "betulla" | "abete", x: number, y: number, s: number, seme: number): void {
  const t = tono(luce);
  const { lato } = TAVOLOZZE[luce];
  const r = dado(seme);
  if (tipo === "abete") {
    c.fillStyle = t("#4d4038");
    c.fillRect(x - s * 0.018, y - s * 0.3, s * 0.036, s * 0.3);
    const palchi = 11;
    for (let i = 0; i < palchi; i++) {
      const v = i / (palchi - 1);
      const py = y - s * lerp(0.14, 0.97, v);
      const L = s * 0.24 * Math.pow(1 - v, 0.8) + s * 0.012;
      for (let j = 0; j < 26 - v * 16; j++) {
        const u = r() * 2 - 1;
        const sole = clamp(0.3 + u * lato * 0.5 + v * 0.25 + (r() - 0.5) * 0.4);
        pennellata(c, x + u * L, py + Math.abs(u) * s * 0.055 + (r() - 0.3) * s * 0.05, s * 0.075, s * 0.02, u * 0.6 + (r() - 0.5) * 0.3, t(mix("#24483f", "#6f9a64", sole)), r, 0.75);
      }
    }
    return;
  }
  // la betulla: fusto sottile che pende appena, chioma alta e stretta a ciuffi, rami che ricadono
  const pende = (r() - 0.5) * 0.12;
  const fusto = (v: number): P => [x + s * (pende * v * v + Math.sin(v * 5 + seme) * 0.008), y - s * v];
  const ciuffi = Array.from({ length: 24 }, () => {
    const v = 0.34 + 0.62 * Math.pow(r(), 0.85);
    const largo = 0.2 * Math.pow(Math.sin(Math.PI * clamp((v - 0.2) / 0.84)), 0.75);
    const u = r() * 2 - 1;
    const [fx, fy] = fusto(v);
    return { x: fx + u * largo * s, y: fy + Math.abs(u) * s * 0.05, u, v, R: s * (0.05 + 0.035 * r()), attacco: fusto(Math.max(0.24, v - 0.1)) };
  });
  const chioma = (Q: typeof ciuffi, buio: number) => {
    for (const q of Q)
      for (let j = 0; j < 44; j++) {
        const a = r() * TAU;
        const d = Math.sqrt(r()) * q.R;
        const massa = j < 14;
        const sole = clamp(0.42 + q.u * lato * 0.28 + (q.v - 0.6) * 0.3 + (Math.cos(a) * lato * 0.24 - Math.sin(a) * 0.3) * (d / q.R) + (r() - 0.5) * 0.25 - (massa ? 0.3 : 0) - buio);
        const col = t(mix(mix("#456b3e", "#a9b953", sole), "#f3dc7c", sole > 0.82 ? 0.4 : 0));
        // foglie piccole che ricadono, più fitte in basso al ciuffo
        pennellata(c, q.x + Math.cos(a) * d, q.y + Math.sin(a) * d * 1.25, s * (massa ? 0.042 : 0.018), s * (massa ? 0.026 : 0.0085), Math.PI / 2 + (r() - 0.5) * 1.3, col, r, massa ? 0.7 : 0.85);
      }
  };
  chioma(ciuffi.slice(0, 11), 0.22);
  for (const [dx, tinta, k] of [[0, "#8d8a88", 1], [0.22 * lato, "#f3ecdc", 0.55]] as const)
    for (let i = 0; i < 24; i++) {
      const [ax, ay] = fusto((i / 24) * 0.94);
      const [bx, by] = fusto(((i + 1.3) / 24) * 0.94);
      const w = s * 0.034 * (1 - (i / 24) * 0.82);
      c.strokeStyle = t(tinta);
      c.lineCap = "round";
      c.lineWidth = w * k;
      c.beginPath();
      c.moveTo(ax + dx * w, ay);
      c.lineTo(bx + dx * w, by);
      c.stroke();
    }
  c.strokeStyle = t("#a59f98");
  for (const q of ciuffi.slice(11)) {
    c.lineWidth = s * 0.007;
    c.beginPath();
    c.moveTo(q.attacco[0], q.attacco[1]);
    c.quadraticCurveTo((q.attacco[0] + q.x) / 2, Math.min(q.attacco[1], q.y) - s * 0.01, q.x, q.y);
    c.stroke();
  }
  // le tacche scure della corteccia
  for (let i = 0; i < 12; i++) {
    const [px, py] = fusto(0.02 + r() * 0.5);
    pennellata(c, px + (r() - 0.5) * s * 0.014, py, s * 0.018, s * 0.005, 0, t("#4a4444"), r, 0.65);
  }
  chioma(ciuffi.slice(11), 0);
}

/** Quanto un punto guarda il sole, da un lato all'altro del quadro: 0 ombra, 1 luce. */
export const versoSole = (luce: NomeLuce, x: number, w: number): number => liscio(((TAVOLOZZE[luce].lato > 0 ? x : w - x) / w - 0.1) / 0.8);
