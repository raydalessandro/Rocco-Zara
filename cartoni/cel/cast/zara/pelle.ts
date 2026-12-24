// cartoni/cel/cast/zara/pelle.ts — la pelle sopra le ossa: tubi, strisce, ciuffi, attacchi.
//
// Un tubo è una catena di sfere con una pelle che si può indicare per posto (u lungo il
// corpo, a attorno). Le strisce sono pezzi di quella pelle: seguono il corpo in ogni posa,
// si stringono di scorcio e spariscono dove il corpo gira.

import type { Penna } from "../../motore/contratti";
import type { Occhio } from "../../motore/contratti";
import { Forma, type Pezzo, contesto, pezzo, piccola, tela } from "../../motore/inchiostro";
import { type P, clamp, curva, lerp, terna } from "../../motore/numeri";
import { vistoDa } from "../../motore/passaggio";

/** Il corpo visto dalla camera, un poco dall'alto: chi è più vicino poggia più in basso nel quadro. */
export interface Vista {
  /** punto del corpo → [x, y, profondità, scala] */
  pro(p: P): number[];
  /** quanto una direzione guarda verso di noi (> 0: si vede) */
  verso(n: P): number;
  s: number;
}
const ALTO = 0.14;
export function vista(x: number, y: number, s: number, yaw: number, occhio?: Occhio): Vista {
  const B = terna([0, 0, 0], { yaw, s });
  if (occhio)
    return {
      pro(p) {
        const q = B.gira(p);
        const [a, b, k] = vistoDa(occhio, q);
        return [x + a * s, y + b * s, q[2] * s, k * s];
      },
      verso(n) {
        const q = B.gira(n);
        return (q[0] * occhio.lato - q[1] * occhio.alto) / occhio.lontana + q[2];
      },
      s,
    };
  return {
    pro(p) {
      const q = B.pro(p);
      return [x + q[0], y + q[1] + q[2] * ALTO, q[2], q[3]];
    },
    verso(n) {
      const q = B.gira(n);
      return q[2] - q[1] * ALTO;
    },
    s,
  };
}
export const sfera = (V: Vista, q: P): number[] => {
  const p = V.pro(q);
  return [p[0], p[1], q[3] * p[3]];
};

const area = (Q: readonly P[]) => Q.reduce((s, p, i) => s + p[0] * Q[(i + 1) % Q.length][1] - Q[(i + 1) % Q.length][0] * p[1], 0);
/** Tutti i pezzi di una sagoma girano dallo stesso verso, o l'unione si buca. */
export const dritto = (Q: number[][]): number[][] => (area(Q) < 0 ? Q.reverse() : Q);

function catmull(C: readonly P[], n: number): number[][] {
  const R: number[][] = [];
  const g = (i: number) => C[clamp(i, 0, C.length - 1)];
  for (let i = 0; i < C.length - 1; i++)
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
      R.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
    }
  R.push([...C[C.length - 1]]);
  return R;
}
const norma = (v: number[]) => {
  const l = Math.hypot(...v) || 1e-6;
  return v.map((x) => x / l);
};
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const croce = (a: P, b: P) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export class Tubo {
  /** centri fitti [x,y,z,r], e per ognuno: dove va (T), dov'è il sopra (N), dov'è la sua sinistra (X) */
  readonly C: number[][];
  private readonly T: number[][] = [];
  private readonly N: number[][] = [];
  private readonly X: number[][] = [];
  readonly lunga: number;
  /** `sopra`: verso dove guarda a = 0 al primo anello; poi segue il tubo senza torcersi */
  constructor(ossa: readonly P[], sopra: P, n = 6) {
    this.C = catmull(ossa, n);
    const L = this.C.length;
    let N = [...sopra];
    let tot = 0;
    for (let i = 0; i < L; i++) {
      const a = this.C[Math.max(0, i - 1)];
      const b = this.C[Math.min(L - 1, i + 1)];
      const T = norma([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      const k = dot(N, T);
      N = norma([N[0] - T[0] * k, N[1] - T[1] * k, N[2] - T[2] * k]);
      this.T.push(T);
      this.N.push(N);
      this.X.push(croce(N, T));
      if (i) tot += Math.hypot(...[0, 1, 2].map((j) => this.C[i][j] - this.C[i - 1][j]));
    }
    // la sinistra è sempre +x: se il sopra è finito dall'altra parte, si rigira
    if (this.X[0][0] < 0) this.X.forEach((v) => v.forEach((_, j) => (v[j] *= -1)));
    this.lunga = tot;
  }
  private a(k: "C" | "T" | "N" | "X", u: number): number[] {
    const A = this[k];
    const x = clamp(u) * (A.length - 1);
    const i = Math.min(A.length - 2, Math.floor(x));
    return A[i].map((v, j) => lerp(v, A[i + 1][j], x - i));
  }
  centro(u: number): number[] {
    return this.a("C", u);
  }
  lungo(u: number): number[] {
    return this.a("T", u);
  }
  /** la direzione che esce dalla pelle in (u, a): a = 0 sopra, + verso la sua sinistra, ±π sotto */
  fuori(u: number, a: number): number[] {
    const N = this.a("N", u);
    const X = this.a("X", u);
    return [0, 1, 2].map((j) => N[j] * Math.cos(a) + X[j] * Math.sin(a));
  }
  pelle(u: number, a: number, k = 1): number[] {
    const c = this.centro(u);
    const n = this.fuori(u, a);
    return [0, 1, 2].map((j) => c[j] + n[j] * c[3] * k);
  }
  /** la sagoma */
  sagoma(V: Vista, F = new Forma(), da = 0, fino = 1): Forma {
    const n = this.C.length - 1;
    const cc = this.C.slice(Math.round(da * n), Math.round(fino * n) + 1).map((q) => sfera(V, q));
    return F.catena(cc);
  }
}

/** Un pezzo di pelle fatto di quadretti: entrano solo quelli che guardano verso di noi. */
export class Toppa {
  readonly p = new Path2D();
  quadro(Q: number[][]): void {
    dritto(Q).forEach((q, i) => (i ? this.p.lineTo(q[0], q[1]) : this.p.moveTo(q[0], q[1])));
    this.p.closePath();
  }
  colora(c: CanvasRenderingContext2D, col: string, bordo = 0.7): void {
    c.fillStyle = col;
    c.fill(this.p);
    c.strokeStyle = col;
    c.lineWidth = bordo;
    c.stroke(this.p);
  }
}

/** Una striscia: i punti per dove passa [u, a], e quanto è larga al centro (unità del corpo). `capi`: quanto sono pieni i due capi. */
export type Striscia = readonly [punti: readonly P[], larga: number, capi?: P];

/** Il profilo di una striscia: affilata in punta, piena in mezzo. */
const profilo = (u: number, [a, b]: P = [0.12, 0]) => {
  const v = lerp(a * 0.5, 1 - b * 0.5, u);
  return Math.pow(Math.sin(Math.PI * clamp(v, 0.001, 0.999)), 0.62);
};

export function strisce(V: Vista, T: Tubo, S: readonly Striscia[], toppa = new Toppa()): Toppa {
  for (const [punti, larga, capi] of S) {
    const C = curva(punti, 6);
    const n = C.length - 1;
    let prima: { l: number[]; r: number[]; v: number } | null = null;
    C.forEach(([u, a], i) => {
      const [u0, a0] = C[Math.max(0, i - 1)];
      const [u1, a1] = C[Math.min(n, i + 1)];
      const R = T.centro(u)[3];
      // la perpendicolare, sulla pelle (a in archi, u in lunghezza)
      // quanto è lunga la pelle qui: fuori da una piega si stira, dentro si stringe
      const e0 = T.pelle(u - 0.02, a);
      const e1 = T.pelle(u + 0.02, a);
      const stira = Math.max(T.lunga * 0.35, Math.hypot(e1[0] - e0[0], e1[1] - e0[1], e1[2] - e0[2]) / (clamp(u + 0.02) - clamp(u - 0.02)));
      const dx = (u1 - u0) * stira;
      const dy = (a1 - a0) * R;
      const l = Math.hypot(dx, dy) || 1;
      const h = (larga / 2) * profilo(i / n, capi);
      const du = ((dy / l) * h) / stira;
      const da = ((-dx / l) * h) / R;
      const ora = { l: V.pro(T.pelle(u + du, a + da, 1.01)), r: V.pro(T.pelle(u - du, a - da, 1.01)), v: V.verso(T.fuori(u, a)) };
      if (prima && prima.v + ora.v > -0.1) toppa.quadro([prima.l, ora.l, ora.r, prima.r]);
      prima = ora;
    });
  }
  return toppa;
}

/** Una zona di pelle: per ogni u, da `da(u)` a `a(u)` attorno al corpo. */
export function zona(V: Vista, T: Tubo, u0: number, u1: number, da: (u: number) => number, a: (u: number) => number, nu = 26, na = 9, toppa = new Toppa()): Toppa {
  const G = Array.from({ length: nu + 1 }, (_, i) => {
    const u = lerp(u0, u1, i / nu);
    return Array.from({ length: na + 1 }, (_, j) => {
      const an = lerp(da(u), a(u), j / na);
      return { q: V.pro(T.pelle(u, an, 1.005)), v: V.verso(T.fuori(u, an)) };
    });
  });
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < na; j++) {
      const Q = [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]];
      if (Q.reduce((s, q) => s + q.v, 0) > -0.12) toppa.quadro(Q.map((q) => q.q));
    }
  return toppa;
}

/**
 * Un ciuffo di pelo: nasce largo sulla pelle in `b`, esce verso `fuori` e si piega verso `piega`.
 * Curvo e morbido: mai una punta dritta.
 */
export function ciuffo(pro: (p: P) => number[], b: P, fuori: P, piega: P, largo: number, lungo: number): number[][] {
  const pu = (k: number, o: number, g: number) => [0, 1, 2].map((j) => b[j] + piega[j] * (k * largo + g * lungo) + fuori[j] * o * lungo);
  const A = pu(-1, -0.25, 0);
  const Bb = pu(1, -0.25, 0);
  const cima = pu(0, 0.72, 0.62);
  const bez = (a: P, c: P, d: P) => Array.from({ length: 7 }, (_, i) => {
    const u = i / 6;
    return [0, 1, 2].map((j) => (1 - u) * (1 - u) * a[j] + 2 * u * (1 - u) * c[j] + u * u * d[j]);
  });
  // la schiena del ciuffo è tonda, la pancia è scavata
  const giro = [...bez(A, pu(-0.75, 0.78, 0), cima), ...bez(cima, pu(0.75, 0.3, 0.12), Bb).slice(1)];
  return dritto(giro.map((p) => pro(p)));
}

// ---------------------------------------------------------------- attacchi --
const strati = new WeakMap<HTMLCanvasElement, CanvasRenderingContext2D>();
/** Una tela di servizio grande come quella della penna. Costa: per un pezzo solo c'è `piccola`. */
export function servizio(pn: Penna): CanvasRenderingContext2D {
  let s = strati.get(pn.maschera.canvas);
  if (!s) {
    const { width, height } = pn.c.canvas;
    s = contesto(tela(width, height));
    strati.set(pn.maschera.canvas, s);
  }
  return s;
}
/**
 * Un pezzo che NASCE da un altro: all'attacco non c'è cucitura. Il colore affiora subito dopo
 * `da`, il contorno più piano, fino ad `a`. Sotto deve esserci già il corpo.
 */
export function pezzoNascente(pn: Penna, F: Forma, o: Pezzo, da: P, a: P): void {
  const { c } = pn;
  const m = c.getTransform();
  const { width, height } = c.canvas;
  const og = (pn.w * 3 + 4) * m.a;
  const x0 = Math.max(0, Math.floor(F.b[0] * m.a + m.e - og));
  // sul pendio la tela è inclinata (m.b)
  const pende = [F.b[0] * m.b, F.b[2] * m.b];
  const y0 = Math.max(0, Math.floor(F.b[1] * m.d + Math.min(...pende) + m.f - og));
  const x1 = Math.min(width, Math.ceil(F.b[2] * m.a + m.e + og));
  const y1 = Math.min(height, Math.ceil(F.b[3] * m.d + Math.max(...pende) + m.f + og));
  if (x1 <= x0 || y1 <= y0) return;
  const [w, h] = [x1 - x0, y1 - y0];
  // una tela sua, non quella delle ombre: dentro la passata `pezzo` usa anche quella
  const L = piccola(w, h, "pelle");
  const riquadro = () => {
    L.setTransform(1, 0, 0, 1, 0, 0);
    L.beginPath();
    L.rect(0, 0, w, h);
    L.clip();
  };
  const passata = (p: Pezzo, fino: number) => {
    L.save();
    riquadro();
    L.globalCompositeOperation = "source-over";
    L.clearRect(0, 0, w, h);
    L.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0);
    pezzo({ ...pn, c: L }, F, p);
    L.globalCompositeOperation = "destination-in";
    const g = L.createLinearGradient(da[0], da[1], lerp(da[0], a[0], fino), lerp(da[1], a[1], fino));
    g.addColorStop(0.1, "rgba(0,0,0,0)");
    g.addColorStop(1, "#000");
    L.fillStyle = g;
    L.fillRect(F.b[0] - 200, F.b[1] - 200, F.b[2] - F.b[0] + 400, F.b[3] - F.b[1] + 400);
    L.restore();
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(L.canvas, 0, 0, w, h, x0, y0, w, h);
    c.restore();
  };
  passata({ ...o, deco: null, forza: 0 }, 1);
  passata({ ...o, w: 0 }, 0.42);
}
