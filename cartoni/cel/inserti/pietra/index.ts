// cartoni/cel/inserti/pietra/index.ts — la pietra segnata, da vicino (p.3, p.16, p.18).
//
// Una tavola tutta sua, larga 3000×1800, vista dall'alto: erba, pietra piatta mezzo
// affondata, le conche. Copre il luogo: si mette nel piano «dietro» e la camera ci
// va sopra (a zoom 1 il quadro ne prende 1920×1080 attorno a x, y). Il fondo è
// dipinto una volta; le conche, l'acqua, la brina e il vapore si muovono.
//
// Il tiepido è FISICO: la brina sta sull'erba e non sulla pietra, l'aria fredda fa un
// filo di vapore. Mai un bagliore, mai un alone.

import type { Fotogramma, Inserto, Penna } from "../../motore/contratti";
import { contesto, pennino, tela, tratto } from "../../motore/inchiostro";
import { type P, TAU, clamp, curva, dado, lerp, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";

export interface DatiPietra {
  /** il centro della tavola, nel mondo del luogo */
  x: number;
  y: number;
  /** le conche piene d'acqua di pioggia, 0…1 (l'alba dopo la tempesta) */
  acqua?: number;
  /** la pietra scura di pioggia, 0…1 */
  bagnata?: number;
  /** il gelo sull'erba attorno, 0…1 */
  brina?: number;
  /** il respiro del tiepido nell'aria fredda, 0…1 */
  vapore?: number;
  /** senza le conche: un altro angolo di pietra, sotto la corda di p.4 */
  liscia?: boolean;
}

const W = 3000;
const H = 1800;

/** Le conche [x, y, raggio] rispetto al centro: tonde, regolari, una accanto all'altra. */
export const CONCHE: readonly P[] = [
  ...Array.from({ length: 6 }, (_, i) => [-300 + i * 172, -168 - Math.sin((i / 5) * Math.PI) * 34, 64]),
  ...Array.from({ length: 5 }, (_, i) => [-214 + i * 172, -34 - Math.sin(((i + 0.5) / 5) * Math.PI) * 30, 60]),
];

const BORDO: readonly P[] = [[-860, -260], [-560, -420], [-60, -452], [470, -420], [830, -270], [930, 20], [800, 300], [380, 430], [-120, 452], [-600, 410], [-900, 180]];
const sagoma = (dy = 0, k = 1): Path2D => {
  const f = new Path2D();
  curva(BORDO.map((p) => [W / 2 + p[0] * k, H / 2 + p[1] * k + dy]), 14, true).forEach((q, i) => (i ? f.lineTo(q[0], q[1]) : f.moveTo(q[0], q[1])));
  f.closePath();
  return f;
};

/** Una lama d'erba, dalla radice alla punta. */
function lama(c: CanvasRenderingContext2D, x: number, y: number, l: number, a: number, w: number, col: string, r: () => number): P {
  const p: P = [x + Math.cos(a) * l + (r() - 0.5) * l * 0.4, y + Math.sin(a) * l];
  const f = pennino(curva([[x, y], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.6], p], 5), w, [0.9, 0]);
  if (f) {
    c.fillStyle = col;
    c.fill(f);
  }
  return p;
}

/** L'erba (e la sua brina, con lo stesso dado: ogni punta ha il suo gelo) e la pietra. */
const fondo = (() => {
  let fatto: { base: HTMLCanvasElement; gelo: HTMLCanvasElement } | null = null;
  return () => {
    if (fatto) return fatto;
    const base = tela(W, H);
    const gelo = tela(W, H);
    const c = contesto(base);
    const g = contesto(gelo);
    const r = dado(131);
    c.fillStyle = "#56733c";
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) pennellata(c, r() * W, r() * H, 60 + r() * 90, 14 + r() * 16, -1.57 + (r() - 0.5) * 1.1, mix("#48632f", "#7d9148", r()), r, 0.5);
    g.fillStyle = "rgba(196,214,230,.5)";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) pennellata(g, r() * W, r() * H, 50 + r() * 70, 10 + r() * 14, -1.57 + (r() - 0.5) * 1.1, mix("#b9cbdb", "#eef4f8", r()), r, 0.35);
    const ciuffi = (n: number, dove: () => P) => {
      const Q = Array.from({ length: n }, dove).sort((a, b) => a[1] - b[1]);
      for (const [x, y, v] of Q)
        for (let j = 0; j < 5; j++) {
          const a = v + (r() - 0.5) * 1.1;
          const l = 60 + r() * 90;
          const w = 9 + r() * 7;
          const col = mix(mix("#5d7f3a", "#a3a94f", r()), r() < 0.4 ? "#33502a" : "#d8d68a", r() * 0.45);
          const x0 = x + (r() - 0.5) * 40;
          const s = Math.floor(r() * 1e6);
          lama(c, x0, y, l, a, w, col, dado(s));
          lama(g, x0, y, l, a, w * 0.72, mix("#a9bfd2", "#f7fbfd", r()), dado(s));
        }
    };
    ciuffi(1100, () => [r() * W, r() * H + 40, -Math.PI / 2]);
    // la pietra: prima il suo buio nell'erba, poi lo spessore, poi il piano
    for (const k of [c, g]) {
      k.save();
      k.filter = "blur(16px)";
      k.globalCompositeOperation = k === g ? "destination-out" : "source-over";
      k.fillStyle = k === g ? "rgba(0,0,0,.75)" : "rgba(28,34,22,.65)";
      k.fill(sagoma(34, 1.015));
      k.restore();
    }
    c.fillStyle = "#64594d";
    c.fill(sagoma(26, 1));
    const piano = sagoma();
    c.save();
    c.fillStyle = "#a39781";
    c.fill(piano);
    c.clip(piano);
    for (let i = 0; i < 3000; i++) {
      const x = W / 2 + (r() * 2 - 1) * 960;
      const y = H / 2 + (r() * 2 - 1) * 480;
      const u = clamp(0.5 - (x - W / 2) / 2600 - (y - H / 2) / 1500 + (r() - 0.5) * 0.45);
      pennellata(c, x, y, 70 + r() * 110, 18 + r() * 26, -0.12 + (r() - 0.5) * 0.7, mix(mix("#7f7464", "#a2957e", clamp(u * 2)), "#c9bb9c", clamp(u * 2 - 1)), r, 0.42);
    }
    // licheni e grana
    for (let i = 0; i < 30; i++) {
      const x = W / 2 + (r() * 2 - 1) * 900;
      const y = H / 2 + (r() * 2 - 1) * 440;
      for (let j = 0; j < 9; j++) pennellata(c, x + (r() - 0.5) * 70, y + (r() - 0.5) * 40, 18 + r() * 16, 8, r() * TAU, mix("#a9a56b", "#c5b98a", r()), r, 0.35);
    }
    for (let i = 0; i < 1500; i++) {
      c.fillStyle = r() < 0.6 ? "rgba(74,64,54,.35)" : "rgba(236,224,196,.4)";
      c.beginPath();
      c.ellipse(W / 2 + (r() * 2 - 1) * 940, H / 2 + (r() * 2 - 1) * 460, 1 + r() * 3.4, 0.8 + r() * 1.8, 0, 0, TAU);
      c.fill();
    }
    // due crepe vecchie, lontane dai segni
    for (const P of [[[-700, 330], [-560, 270], [-470, 290], [-330, 240]], [[640, -330], [700, -210], [670, -120], [740, 10]]]) {
      const Q = P.map((p) => [p[0] + W / 2, p[1] + H / 2]);
      tratto(c, Q.map((q) => [q[0] + 2, q[1] + 3]), 5, "rgba(232,220,192,.6)", [0, 0]);
      tratto(c, Q, 5, "rgba(66,54,46,.75)", [0, 0]);
    }
    c.restore();
    // il filo di luce sul bordo alto e l'inchiostro attorno
    c.lineJoin = "round";
    c.strokeStyle = "rgba(240,228,200,.55)";
    c.lineWidth = 9;
    c.save();
    c.clip(piano);
    c.stroke(piano);
    c.restore();
    c.strokeStyle = "#3f342c";
    c.lineWidth = 5;
    c.stroke(piano);
    // il gelo si ferma al bordo: la pietra è tiepida. Ma i ciuffi che le salgono addosso gelano anche loro
    g.save();
    g.globalCompositeOperation = "destination-out";
    g.fill(piano);
    g.restore();
    const B = curva(BORDO, 14, true);
    ciuffi(150, () => {
      const p = B[Math.floor(r() * B.length)];
      const giu = p[1] > 0;
      return [W / 2 + p[0] * 1.03, H / 2 + p[1] * 1.03 + (giu ? 70 : 8), giu || Math.abs(p[0]) < 700 ? -Math.PI / 2 : p[0] > 0 ? -2.2 : -0.95];
    });
    fatto = { base, gelo };
    return fatto;
  };
})();

function conca(pn: Penna, x: number, y: number, r: number, acqua: number, t: number, n: number): void {
  const { c, luce } = pn;
  const L = luce.lato;
  const ry = r * 0.78;
  const el = (dx: number, dy: number, k: number) => {
    const f = new Path2D();
    f.ellipse(x + dx, y + dy, r * k, ry * k, 0, 0, TAU);
    return f;
  };
  const bocca = el(0, 0, 1);
  // il labbro consumato, dalla parte opposta alla luce
  c.fillStyle = "rgba(233,221,193,.85)";
  c.fill(el(-L * 4, 6, 1.045));
  c.fillStyle = "#8b7f6c";
  c.fill(bocca);
  c.save();
  c.clip(bocca);
  // scodella: la parete in luce, il fondo, l'ombra netta sotto l'orlo
  c.fillStyle = "#b2a58b";
  c.fill(el(-L * r * 0.3, ry * 0.34, 0.98));
  c.fillStyle = "#968a75";
  c.fill(el(-L * r * 0.08, ry * 0.12, 0.72));
  const om = new Path2D();
  om.rect(x - 2 * r, y - 2 * r, 4 * r, 4 * r);
  om.addPath(el(-L * r * 0.24, ry * 0.3, 1.02));
  c.fillStyle = "rgba(74,60,62,.62)";
  c.fill(om, "evenodd");
  if (acqua > 0) {
    // piena: acqua trasparente. Sotto si vede ancora il fondo, più scuro; sopra c'è il cielo, chiaro da una parte sola
    const k = 0.66 + 0.26 * acqua;
    c.globalAlpha = clamp(acqua * 1.6);
    const pelo = el(0, 3, k);
    // la riga bagnata dove l'acqua tocca la pietra
    c.fillStyle = "#4f493f";
    c.fill(el(0, 4, k + 0.05));
    c.fillStyle = "#6f6d63";
    c.fill(pelo);
    c.save();
    c.clip(pelo);
    c.fillStyle = "rgba(48,54,58,.55)";
    c.fill(el(L * r * 0.12, -ry * 0.1, k * 0.72));
    const tr = Math.sin(t * 1.5 + n * 1.9);
    // il cielo ci si specchia piatto, con un taglio netto: è questo che la fa acqua e non una biglia
    c.fillStyle = "rgba(150,172,184,.5)";
    c.fill(pelo);
    const cielo = new Path2D();
    cielo.ellipse(x - L * r * 0.3, y + ry * 0.36 + tr * 1.2, r * k * 0.98, ry * k * 0.8, -L * 0.25, 0, TAU);
    c.fillStyle = "rgba(200,217,224,.68)";
    c.fill(cielo);
    // l'orlo di pietra si specchia dentro, e trema appena
    const riflesso = new Path2D();
    riflesso.rect(x - 2 * r, y - 2 * r, 4 * r, 4 * r);
    riflesso.addPath(el(-L * r * 0.16, ry * 0.34 + tr * 1.5, k * 1.02));
    c.fillStyle = "rgba(70,72,70,.6)";
    c.fill(riflesso, "evenodd");
    // un'increspatura sola, che segue il bordo in basso
    const giro = Array.from({ length: 9 }, (_, i) => {
      const q = Math.PI * (L > 0 ? lerp(0.56, 0.86, i / 8) : lerp(0.44, 0.14, i / 8));
      return [x + Math.cos(q) * r * (k - 0.17), y + 3 + Math.sin(q) * ry * (k - 0.17) + tr * 0.8];
    });
    tratto(c, giro, 3.2, "rgba(246,250,250,.75)");
    c.restore();
    c.globalAlpha = 1;
  }
  c.restore();
  // l'orlo a pennino: pieno in alto, che si perde in basso
  const arco = (a: number, b: number) => Array.from({ length: 15 }, (_, i) => {
    const q = lerp(a, b, i / 14);
    return [x + Math.cos(q) * r, y + Math.sin(q) * ry];
  });
  tratto(c, arco(Math.PI * 0.86, Math.PI * 2.14), pn.w * 1.7, "#43372f");
  tratto(c, arco(Math.PI * 0.22, Math.PI * 0.8), pn.w * 0.8, "rgba(67,55,47,.6)");
}

function pietra(pn: Penna, d: DatiPietra, f: Fotogramma): void {
  const { c } = pn;
  const { x, y, acqua = 0, bagnata = 0, brina = 0, vapore = 0, liscia = false } = d;
  const F = fondo();
  c.save();
  c.translate(x - W / 2, y - H / 2);
  c.drawImage(F.base, 0, 0);
  if (brina > 0) {
    c.globalAlpha = clamp(brina);
    c.drawImage(F.gelo, 0, 0);
    c.globalAlpha = 1;
  }
  if (bagnata > 0) {
    // il bagnato è solo il colore più scuro: i trattini chiari sono dell'acqua, non della pietra
    c.save();
    c.clip(sagoma());
    c.globalCompositeOperation = "multiply";
    c.globalAlpha = bagnata * 0.55;
    c.fillStyle = "#8b8fa3";
    c.fillRect(0, 0, W, H);
    c.restore();
  }
  c.translate(W / 2, H / 2);
  const t = f.mondo - f.t + f.q;
  if (!liscia) CONCHE.forEach(([cx, cy, r], n) => conca(pn, cx, cy, r, acqua, t, n));
  c.restore();
  if (vapore > 0) {
    // sale piano dal piano della pietra e si disfa
    const r = dado(71);
    c.save();
    c.translate(x, y);
    for (let i = 0; i < 16; i++) {
      const px = (r() * 2 - 1) * 760;
      const py = -260 + r() * 600;
      const v = 0.07 + r() * 0.06;
      const u = (((t * v + r()) % 1) + 1) % 1;
      const X = px + Math.sin(t * 0.5 + i * 1.7) * 60 * u;
      const Y = py - u * 330;
      const R = 70 + u * 190;
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      const a = Math.sin(u * Math.PI) * 0.2 * vapore;
      g.addColorStop(0, `rgba(246,248,250,${a})`);
      g.addColorStop(1, "rgba(246,248,250,0)");
      c.save();
      c.translate(X, Y);
      c.scale(R, R * 0.6);
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    c.restore();
  }
}

export const inserto: Inserto<DatiPietra> = { id: "pietra", disegna: pietra };
