// cartoni/cel/motore/inchiostro.ts — i ferri di chi disegna: pennino, pezzi, occhi.
//
// Un pezzo di figura = inchiostro + colore piatto + decori + ombra netta. L'ombra è
// la sagoma meno sé stessa spostata verso la luce; il contorno si disegna prima del
// colore, così resta solo attorno all'unione. Gira solo nel browser (Path2D, tele).

import type { Penna } from "./contratti";
import { type P, type Terna, TAU, clamp, curva, curva3, guscio, lerp, mix, rampa, rgba } from "./numeri";

export const tela = (w: number, h: number): HTMLCanvasElement => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};
export const contesto = (k: HTMLCanvasElement): CanvasRenderingContext2D => k.getContext("2d")!;

/** Segue i punti (senza riempire): per i decori a mano libera. */
export const segui = (c: CanvasRenderingContext2D | Path2D, P: readonly P[]): void =>
  P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));

/** L'unione di più volumi, col suo riquadro. */
export class Forma {
  p = new Path2D();
  b = [1e9, 1e9, -1e9, -1e9];
  poli(P: readonly P[]): this {
    segui(this.p, P);
    for (const q of P) {
      this.b[0] = Math.min(this.b[0], q[0]);
      this.b[1] = Math.min(this.b[1], q[1]);
      this.b[2] = Math.max(this.b[2], q[0]);
      this.b[3] = Math.max(this.b[3], q[1]);
    }
    this.p.closePath();
    return this;
  }
  /** il guscio attorno a dei cerchi [x,y,r] */
  gusci(cc: readonly P[]): this {
    return this.poli(guscio(cc));
  }
  /** una catena di cerchi, uno dopo l'altro */
  catena(cc: readonly P[]): this {
    for (let i = 0; i + 1 < cc.length; i++) this.gusci([cc[i], cc[i + 1]]);
    return this;
  }
  /** una catena morbida, senza spigoli: zampe e code */
  arto(cc: readonly P[], n = 5): this {
    return this.catena(curva3(cc, n));
  }
}

type Spessore = number | ((u: number) => number);

/** Un tratto di pennino lungo i punti: grosso in mezzo, sottile in punta (`punta`: 0 = affilata, 1 = piena… per capo). */
export function pennino(P: readonly P[], w: Spessore, punta: P = [0, 0]): Path2D | null {
  const n = P.length;
  if (n < 2) return null;
  const A: number[][] = [];
  const B: number[][] = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)];
    const b = P[Math.min(n - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const dx = (b[0] - a[0]) / l;
    const dy = (b[1] - a[1]) / l;
    const u = i / (n - 1);
    const k = typeof w === "function" ? w(u) : w * Math.pow(Math.sin(Math.PI * clamp(lerp(0.5 * punta[0], 1 - 0.5 * punta[1], u))), 0.7);
    A.push([P[i][0] - (dy * k) / 2, P[i][1] + (dx * k) / 2]);
    B.push([P[i][0] + (dy * k) / 2, P[i][1] - (dx * k) / 2]);
  }
  const f = new Path2D();
  segui(f, A.concat(B.reverse()));
  f.closePath();
  return f;
}

/** Un segno d'inchiostro che passa per i punti. */
export function tratto(c: CanvasRenderingContext2D, P: readonly P[], w: Spessore, col: string, punta?: P): void {
  const f = pennino(curva(P), w, punta);
  if (!f) return;
  c.fillStyle = col;
  c.fill(f);
}

/** L'ombra di un pezzo sotto la luce di adesso: il suo colore per quello della luce. */
function ombraIn(css: string, luce: string): string {
  const a = css.startsWith("#") ? [1, 3, 5].map((i) => parseInt(css.slice(i, i + 2), 16)) : (css.match(/[\d.]+/g) ?? []).map(Number);
  return `rgb(${[1, 3, 5].map((i, j) => Math.round((a[j] * parseInt(luce.slice(i, i + 2), 16)) / 255)).join(",")})`;
}

export interface Pezzo {
  base: string;
  /** colore dell'ombra di giorno (moltiplicato) */
  ombra?: string;
  /** di quanto l'ombra si ritira verso la luce, con la luce a destra: [dx, dy] */
  luce?: P;
  ink?: string;
  /** spessore del contorno (default: quello della penna; 0 = senza) */
  w?: number;
  /** i decori, ritagliati dentro la sagoma */
  deco?: ((c: CanvasRenderingContext2D) => void) | null;
  /** il contorno sfuma da [x0,y0] a [x1,y1]: per gli attacchi senza cucitura */
  sfuma?: P | null;
  /** forza dell'ombra, 0…1 */
  forza?: number;
}

const piccole = new Map<string, CanvasRenderingContext2D>();
/** Una tela di servizio che contiene w×h, scelta tra poche misure e riusata. `uso`: chi ne tiene due insieme le vuole diverse. */
export function piccola(w: number, h: number, uso = "ombra"): CanvasRenderingContext2D {
  const misura = (v: number) => Math.max(64, 2 ** Math.ceil(Math.log2(v)));
  const [L, A] = [misura(w), misura(h)];
  const nome = `${uso} ${L}x${A}`;
  let c = piccole.get(nome);
  if (!c) piccole.set(nome, (c = contesto(tela(L, A))));
  return c;
}

export function pezzo(pn: Penna, F: Forma, o: Pezzo): void {
  const { c } = pn;
  const { base, ombra = "rgb(190,158,164)", luce = [14, -16], ink = "#3b2820", w = pn.w, deco = null, sfuma = null, forza = 1 } = o;
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  if (w > 0) {
    let s: string | CanvasGradient = ink;
    if (sfuma) {
      s = c.createLinearGradient(sfuma[0], sfuma[1], sfuma[2], sfuma[3]);
      s.addColorStop(0, rgba(ink, 0));
      s.addColorStop(1, ink);
    }
    c.strokeStyle = s;
    c.lineWidth = w * 2;
    c.stroke(F.p);
    c.translate(-w * 0.4, w * 0.45);
    c.stroke(F.p);
    c.translate(w * 0.4, -w * 0.45);
  }
  c.clip(F.p);
  c.fillStyle = base;
  c.fill(F.p);
  if (deco) deco(c);
  if (forza > 0) {
    const [x0, y0, x1, y1] = F.b;
    const m = c.getTransform();
    // sul pendio la tela è inclinata (m.b): il riquadro si allarga di quanto scende da un lato all'altro
    const [b0, b1] = [Math.min(x0 * m.b, x1 * m.b), Math.max(x0 * m.b, x1 * m.b)];
    const X0 = Math.max(0, Math.floor(x0 * m.a + m.e) - 4);
    const Y0 = Math.max(0, Math.floor(y0 * m.d + b0 + m.f) - 4);
    const X1 = Math.min(c.canvas.width, Math.ceil(x1 * m.a + m.e) + 4);
    const Y1 = Math.min(c.canvas.height, Math.ceil(y1 * m.d + b1 + m.f) + 4);
    if (X1 > X0 && Y1 > Y0) {
      // su una tela piccola: usarla come figura ne costa una copia intera, e i pezzi sono decine a fotogramma
      const mc = piccola(X1 - X0, Y1 - Y0);
      mc.save();
      mc.setTransform(1, 0, 0, 1, 0, 0);
      mc.beginPath();
      mc.rect(0, 0, X1 - X0, Y1 - Y0);
      mc.clip();
      mc.globalCompositeOperation = "source-over";
      mc.clearRect(0, 0, X1 - X0, Y1 - Y0);
      mc.fillStyle = ombraIn(ombra, pn.luce.ombra);
      mc.fillRect(0, 0, X1 - X0, Y1 - Y0);
      mc.setTransform(m.a, m.b, m.c, m.d, m.e - X0, m.f - Y0);
      mc.translate(luce[0] * pn.luce.lato, luce[1]);
      mc.globalCompositeOperation = "destination-out";
      mc.fillStyle = "#000";
      mc.fill(F.p);
      mc.restore();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "multiply";
      c.globalAlpha = forza;
      c.drawImage(mc.canvas, 0, 0, X1 - X0, Y1 - Y0, X0, Y0, X1 - X0, Y1 - Y0);
    }
  }
  c.restore();
}

export interface Occhio {
  chiuso?: number;
  gx?: number;
  gy?: number;
  /** il colore in basso e quello in alto */
  iride: string;
  iride2: string;
  pup?: number;
  ink?: string;
  /** il colore della palpebra: la pelle attorno */
  pelle: string;
  w?: number;
  felice?: number;
  /** la palpebra di sotto che sale */
  sotto?: number;
  /** quanto è grande l'iride nell'occhio */
  irr?: number;
  rabbia?: number;
  ciglia?: number;
}

/** Un contorno chiuso, dai suoi punti. */
function chiudi(L: readonly (readonly number[])[]): Path2D {
  const f = new Path2D();
  L.forEach((q, i) => (i ? f.lineTo(q[0], q[1]) : f.moveTo(q[0], q[1])));
  f.closePath();
  return f;
}

/** Quanto un occhio socchiuso è dolce, 0…1: a metà strada sì, quasi aperto o quasi chiuso no, e chi è arrabbiato mai. */
const dolcezza = (chiuso: number, rabbia: number): number => rampa(chiuso, 0.12, 0.35) * (1 - rampa(chiuso, 0.7, 0.9)) * clamp(1 - 1.6 * Math.max(0, rabbia));

/**
 * Dov'è il bordo della palpebra di sopra, da −1 (occhio aperto) in giù. `x` va dall'angolo del naso (−1) a quello di fuori (1).
 * A metà strada resta ad arco e scende dalla parte di fuori: una palpebra dritta, tenuta, sembra cattiva.
 */
export function palpebra(x: number, chiuso: number, rabbia = 0, largo = 1.22, alto = 1.1): number {
  const arco = (lerp(-1.02, 0.8, chiuso) * Math.sqrt(Math.max(0, largo - x * x))) / alto + chiuso * 0.12;
  return arco - rabbia * x * 0.35 + dolcezza(chiuso, rabbia) * (0.52 * x * x + 0.2 * x - 0.16);
}

/** Un occhio sulla pelle: centro p, assi u e v nello spazio della testa. */
export function occhio(pn: Penna, T: Terna, p: P, u: P, v: P, o: Occhio): void {
  const { c } = pn;
  const Q = (a: number, b: number): number[] => T.pro([0, 1, 2].map((i) => p[i] + u[i] * a + v[i] * b));
  const n = T.gira([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]);
  const nl = Math.hypot(...n);
  n[2] /= nl;
  const vis = Math.abs(n[2]);
  if (n[2] < 0.1) return;
  const {
      chiuso = 0,
      gx = 0,
      gy = 0,
      iride,
      iride2,
      pup = 0.5,
      ink = "#2b1a16",
      pelle,
      w = pn.w,
      felice = 0,
      sotto = 0,
      irr = 0.82,
    } = o;
  const giro = (R: number, ox = 0, oy = 0, ry = R) => {
    const f = new Path2D();
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36) * TAU,
        q = Q(ox + Math.cos(a) * R, oy + Math.sin(a) * ry);
      if (i) f.lineTo(q[0], q[1]);
      else f.moveTo(q[0], q[1]);
    }
    f.closePath();
    return f;
  };
  if (chiuso > 0.92) {
    const s = felice ? -1 : 1,
      A: number[][] = [];
    for (let i = 0; i <= 10; i++) {
      const a = -1.08 + (i / 10) * 2.16;
      A.push(Q(a, s * (0.42 * (1 - a * a)) + (felice ? 0.3 : 0.25)));
    }
    tratto(c, A, w * 2.1, ink, [0.1, 0.1]);
    return;
  }
  c.save();
  c.fillStyle = "#fffaf0";
  const E = giro(1);
  c.fill(E);
  c.clip(E);
  c.fillStyle = "rgba(120,90,110,.28)";
  c.fill(giro(1, 0, -1.45, 1));
  const ix = gx * 0.3,
    iy = gy * 0.24 + 0.03;
  c.fillStyle = mix(iride2, "#1c1210", 0.35);
  c.fill(giro(irr + 0.05, ix, iy));
  const a = Q(ix, iy - irr),
    b = Q(ix, iy + irr),
    g = c.createLinearGradient(a[0], a[1], b[0], b[1]);
  g.addColorStop(0.1, iride2);
  g.addColorStop(0.95, iride);
  c.fillStyle = g;
  c.fill(giro(irr - 0.05, ix, iy));
  c.fillStyle = "#1d120f";
  c.fill(giro(irr * pup, ix, iy));
  c.fillStyle = "rgba(255,240,200,.35)";
  c.fill(giro(irr * 0.5, ix + 0.1, iy + irr * 0.55, irr * 0.24));
  const h = Q(ix + 0.28, iy - 0.36),
    r = Math.sqrt(vis) * 0.25 * Math.hypot(...u) * T.pro(p)[3];
  c.fillStyle = "#fff";
  c.beginPath();
  c.ellipse(h[0], h[1], r, r * 1.15, 0, 0, TAU);
  c.fill();
  const h2 = Q(ix - 0.32, iy + 0.34);
  c.beginPath();
  c.arc(h2[0], h2[1], r * 0.42, 0, TAU);
  c.fill();
  // palpebre
  const est = p[0] > 0 ? 1 : -1;
  const L: number[][] = [];
  for (let i = 0; i <= 12; i++) {
    const x = -1.15 + (i / 12) * 2.3;
    L.push(Q(x, palpebra(x * est, chiuso, o.rabbia, 1.35, 1.16)));
  }
  const up = [Q(1.4, -1.7), Q(-1.4, -1.7)];
  c.fillStyle = pelle;
  const palpebre = [chiudi(curva(L).concat(up))];
  if (sotto > 0) {
    const S: number[][] = [];
    for (let i = 0; i <= 8; i++) {
      const x = -1.2 + (i / 8) * 2.4;
      S.push(Q(x, lerp(1.1, 0.35, sotto) - 0.25 * (1 - x * x) * sotto + 0.1));
    }
    palpebre.push(chiudi(S.concat([Q(1.4, 1.8), Q(-1.4, 1.8)])));
  }
  for (const f of palpebre) c.fill(f);
  c.restore();
  // sul bordo del ritaglio il bianco filtra sotto la palpebra: lì si ripassa con la pelle
  for (const f of palpebre) {
    c.save();
    c.clip(f);
    c.strokeStyle = pelle;
    c.lineWidth = w;
    c.stroke(E);
    c.restore();
  }
  // la riga delle ciglia, spessa sopra
  const lid: number[][] = [];
  for (let i = 0; i <= 14; i++) {
    const x = -1.06 + (i / 14) * 2.12;
    lid.push(Q(x, palpebra(x * est, chiuso, o.rabbia)));
  }
  tratto(c, lid, w * 2.3, ink, [0.15, 0.15]);
  const giu = 0.3 * dolcezza(chiuso, o.rabbia || 0);
  if (o.ciglia)
    for (const q of [0.82, 1.02]) {
      const A = Q(q * est, -0.55 + chiuso * 0.9 + giu),
        B = Q((q + 0.38) * est, -0.95 + chiuso * 1.1 + giu);
      tratto(c, [A, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 1], B], w * 1.2, ink, [1, 0]);
    }
  const lo: number[][] = [];
  for (let i = 0; i <= 10; i++) {
    const a = 0.5 + (i / 10) * (Math.PI - 1);
    lo.push(Q(Math.cos(a) * 1.0, Math.sin(a) * 1.0 * (1 - sotto * 0.5)));
  }
  tratto(c, lo, w * 0.75, ink);
}
