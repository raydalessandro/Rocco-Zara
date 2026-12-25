// cartoni/cel/solido/persona/viso.ts — la faccia, dipinta su una tela e stesa sulla testa. Gira nel browser.
//
// Si misura in mezze larghezze del viso, con lo zero in mezzo agli occhi e y in su (come testa.ts). `x` positivo è la sua
// sinistra, che da davanti è la nostra destra.

import { clamp, dado, lerp, rgba, mix, TAU } from "../../motore/numeri";
import type { Persona, Viso } from "./posa";

type C = CanvasRenderingContext2D;
const INCHIOSTRO = "#3a2417";

/** Un tratto di pennino che si apre e si chiude: passa per i punti, largo `w` nel punto più pieno. */
function segno(c: C, P: readonly (readonly [number, number])[], w: number, col: string, dove = 0.5, punte = 0.18): void {
  const n = 26;
  const q = (t: number): [number, number] => {
    const m = P.length - 1;
    const i = Math.min(m - 1, Math.floor(t * m));
    const u = t * m - i;
    const g = (k: number) => P[clamp(k, 0, m)];
    const f = (j: 0 | 1) => 0.5 * (2 * g(i)[j] + (g(i + 1)[j] - g(i - 1)[j]) * u + (2 * g(i - 1)[j] - 5 * g(i)[j] + 4 * g(i + 1)[j] - g(i + 2)[j]) * u * u + (3 * g(i)[j] - g(i - 1)[j] - 3 * g(i + 1)[j] + g(i + 2)[j]) * u * u * u);
    return [f(0), f(1)];
  };
  const su: number[][] = [];
  const giu: number[][] = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    const [x, y] = q(t);
    const [a, b] = [q(Math.max(0, t - 0.02)), q(Math.min(1, t + 0.02))];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const s = t < dove ? t / dove : (1 - t) / (1 - dove);
    const h = (w / 2) * lerp(punte, 1, Math.sin((clamp(s) * Math.PI) / 2));
    const [nx, ny] = [(-(b[1] - a[1]) / l) * h, ((b[0] - a[0]) / l) * h];
    su.push([x + nx, y + ny]);
    giu.push([x - nx, y - ny]);
  }
  c.fillStyle = col;
  c.beginPath();
  [...su, ...giu.reverse()].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.fill();
}

function occhio(c: C, P: Persona, V: Viso, lato: 1 | -1): void {
  const { x, grandi } = P.misure.occhi;
  const felice = clamp(V.felice ?? 0);
  const chiuso = clamp(V.chiuso ?? 0);
  const apre = (1 - chiuso) * (1 - 0.35 * felice);
  const w = 0.222 * grandi;
  const h = 0.222 * grandi;
  const col = P.tinte.iride;
  c.save();
  c.translate(lato * x, 0);
  const su = lerp(-0.05, h, apre);
  const giu = -h * lerp(0.25, 0.86, apre) + 0.10 * (V.strizza ?? 0) + 0.10 * felice;
  // la mandorla: il canto di fuori un filo più alto
  const forma = () => {
    c.beginPath();
    c.moveTo(-w * lato, -0.02);
    c.bezierCurveTo(-w * 0.86 * lato, su * 1.12, w * 0.55 * lato, su * 1.22, w * lato, 0.035);
    c.bezierCurveTo(w * 0.8 * lato, giu * 1.12, -w * 0.62 * lato, giu * 1.18, -w * lato, -0.02);
    c.closePath();
  };
  if (apre > 0.08) {
    c.save();
    forma();
    c.fillStyle = "#fbf3e2";
    c.fill();
    c.clip();
    const gx = clamp(V.gx ?? 0, -1, 1) * 0.095;
    const gy = -clamp(V.gy ?? 0, -1, 1) * 0.075 + 0.012;
    const r = 0.172 * grandi;
    const g = c.createRadialGradient(gx, gy - r * 0.35, r * 0.1, gx, gy, r);
    g.addColorStop(0, mix(col, "#e0a860", 0.42));
    g.addColorStop(0.62, col);
    g.addColorStop(1, mix(col, "#1a0f08", 0.72));
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(gx, gy, r * 0.94, r * 1.04, 0, 0, TAU);
    c.fill();
    c.fillStyle = "#1b100a";
    c.beginPath();
    c.ellipse(gx, gy, r * (0.46 + 0.22 * (V.pup ?? 0.4)), r * (0.52 + 0.22 * (V.pup ?? 0.4)), 0, 0, TAU);
    c.fill();
    // la luce negli occhi viene sempre dalla stessa parte
    c.fillStyle = "#fffaf0";
    c.beginPath();
    c.ellipse(gx + 0.052, gy + 0.062, 0.036, 0.042, 0, 0, TAU);
    c.fill();
    c.globalAlpha = 0.5;
    c.beginPath();
    c.ellipse(gx - 0.05, gy - 0.07, 0.022, 0.018, 0, 0, TAU);
    c.fill();
    c.globalAlpha = 1;
    // l'ombra della palpebra sul bianco
    const o = c.createLinearGradient(0, su, 0, su - 0.13);
    o.addColorStop(0, rgba("#6b4630", 0.55));
    o.addColorStop(1, rgba("#6b4630", 0));
    c.fillStyle = o;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  // la riga delle ciglia, piena; sotto appena accennata; e la piega della palpebra
  const a = su * 0.93;
  segno(c, [[-w * 1.04 * lato, -0.035], [-w * 0.55 * lato, a * 0.80], [w * 0.1 * lato, a * 0.99], [w * 0.68 * lato, a * 0.74], [w * 1.12 * lato, 0.03]], 0.066, INCHIOSTRO, 0.62, 0.3);
  if (apre > 0.2) {
    segno(c, [[-w * 0.7 * lato, giu * 0.72], [0, giu * 0.99], [w * 0.75 * lato, giu * 0.62]], 0.022, rgba("#6b3d26", 0.75));
    segno(c, [[-w * 0.7 * lato, su + 0.055], [w * 0.1 * lato, su + 0.10], [w * 0.95 * lato, su * 0.55 + 0.07]], 0.02, rgba("#8a5433", 0.6));
  } else if (felice > 0.3) segno(c, [[-w * lato, -0.05], [0, 0.05], [w * lato, -0.04]], 0.05, INCHIOSTRO);
  c.restore();
}

function bocca(c: C, P: Persona, V: Viso): void {
  const apre = clamp(V.bocca ?? 0);
  const s = clamp(V.sorriso ?? 0.5, -1, 1);
  const y0 = lerp(-0.76, -0.66, P.misure.tondo);
  const w = 0.25 + 0.10 * Math.max(0, s) - 0.07 * apre * (1 - Math.max(0, s)) + 0.02 * s;
  const canto = 0.085 * s;
  const scuro = "#5a2c1e";
  if (apre > 0.06) {
    const giu = 0.05 + 0.24 * apre;
    const su = 0.03 + 0.15 * apre * (1 - Math.max(0, s));
    const forma = () => {
      c.beginPath();
      c.moveTo(-w, y0 + canto);
      c.bezierCurveTo(-w * 0.5, y0 + su - 0.02 * s, w * 0.5, y0 + su - 0.02 * s, w, y0 + canto);
      c.bezierCurveTo(w * 0.72, y0 - giu * 1.18, -w * 0.72, y0 - giu * 1.18, -w, y0 + canto);
      c.closePath();
    };
    c.save();
    forma();
    c.fillStyle = "#6e2a22";
    c.fill();
    c.clip();
    c.fillStyle = "#cf6f5c";
    c.beginPath();
    c.ellipse(0, y0 - giu * 1.02, w * 0.62, giu * 0.5, 0, 0, TAU);
    c.fill();
    if (s > -0.2) {
      c.fillStyle = "#fbf3e0";
      c.beginPath();
      c.ellipse(0, y0 + su + 0.02, w * 0.86, 0.075 + 0.02 * apre, 0, 0, TAU);
      c.fill();
    }
    c.restore();
    c.strokeStyle = scuro;
    c.lineWidth = 0.026;
    c.lineJoin = "round";
    forma();
    c.stroke();
  } else segno(c, [[-w, y0 + canto], [-w * 0.5, y0 - canto * 0.28], [0, y0 - canto * 0.62], [w * 0.5, y0 - canto * 0.28], [w, y0 + canto]], 0.034, scuro, 0.5, 0.45);
  if (s > 0.1) for (const q of [-1, 1]) segno(c, [[q * (w + 0.015), y0 + canto + 0.045], [q * (w + 0.035), y0 + canto + 0.005], [q * (w + 0.015), y0 + canto - 0.035]], 0.02, rgba(scuro, 0.7));
  segno(c, [[-0.07, y0 - 0.19 - 0.24 * apre], [0, y0 - 0.21 - 0.24 * apre], [0.07, y0 - 0.19 - 0.24 * apre]], 0.018, rgba("#9a5a3a", 0.55));
}

/** Dipinge la faccia in un riquadro di lato `lato`, col bordo in basso a sinistra in (ox, oy) contando dall'alto. */
export function dipingiViso(c: C, P: Persona, V: Viso, ox: number, oy: number, lato: number): void {
  const k = lato / 2.7;
  const T = P.tinte;
  c.save();
  c.beginPath();
  c.rect(ox, oy, lato, lato);
  c.clip();
  c.clearRect(ox, oy, lato, lato);
  c.setTransform(k, 0, 0, -k, ox + lato / 2, oy + lato - 1.45 * k);
  c.lineCap = "round";
  // le gote e la punta del naso
  const macchia = (x: number, y: number, rx: number, ry: number, col: string, f: number) => {
    c.save();
    c.translate(x, y);
    c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, rgba(col, f));
    g.addColorStop(0.55, rgba(col, f * 0.6));
    g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  };
  const y1 = lerp(-0.42, -0.38, P.misure.tondo);
  for (const s of [-1, 1]) macchia(s * 0.66, y1, 0.40, 0.29, T.gote, 0.56);
  macchia(0, -0.37, 0.2, 0.15, T.gote, 0.42);
  // le lentiggini
  const r = dado(P.ciuffi + 5);
  for (let i = 0; i < T.lentiggini; i++) {
    const s = i % 2 ? 1 : -1;
    const [x, y] = [s * (0.28 + 0.5 * r()), y1 + 0.14 - 0.30 * r()];
    c.fillStyle = rgba("#a35a34", 0.35 + 0.35 * r());
    c.beginPath();
    c.ellipse(x, y, 0.010 + 0.011 * r(), 0.009 + 0.009 * r(), 0, 0, TAU);
    c.fill();
  }
  // il naso: la punta e una narice accennata
  segno(c, [[-0.10, -0.40], [-0.055, -0.45], [0.02, -0.455], [0.09, -0.43], [0.115, -0.38]], 0.028, rgba("#8a4a2c", 0.85), 0.5, 0.3);
  for (const s of [1, -1] as const) occhio(c, P, V, s);
  // le sopracciglia
  const cruccio = clamp(V.cruccio ?? 0, -1, 1);
  for (const [i, s] of ([1, -1] as const).entries()) {
    const su = (V.ciglio?.[i] ?? 0) * 0.09 - 0.05 * (V.strizza ?? 0) + 0.04 * (V.felice ?? 0);
    const x = P.misure.occhi.x;
    const dentro = su - 0.15 * cruccio;
    const fuori = su + 0.035 * cruccio;
    const y = 0.43 + 0.02 * P.misure.tondo;
    segno(c, [[s * (x - 0.23), y + 0.01 + dentro], [s * (x - 0.05), y + 0.075 + (dentro + fuori) / 2], [s * (x + 0.13), y + 0.055 + fuori], [s * (x + 0.27), y - 0.045 + fuori]], 0.075, mix(T.capelli, "#2a170d", 0.42), 0.35, 0.25);
    if (cruccio > 0.4) segno(c, [[s * 0.09, 0.40 + dentro], [s * 0.075, 0.32 + dentro], [s * 0.1, 0.25 + dentro]], 0.018, rgba("#8a4a2c", 0.6));
  }
  bocca(c, P, V);
  c.restore();
}
