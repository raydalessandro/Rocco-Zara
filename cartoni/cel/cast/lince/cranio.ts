// cartoni/cel/cast/lince/cranio.ts — una testa fatta di sfere, con la pelle che si può indicare
// per longitudine e latitudine. Serve alle linci e alle lontre: macchie, strisce e parti chiare
// stanno SULLA pelle, quindi girano con la testa. (La testa di Zara ha la sua, in zara/testa.ts.)

import { type P, type Terna, clamp, curva, lerp } from "../../motore/numeri";
import { type Striscia, Toppa } from "../../attrezzi/corpo/pelle";

const G = Math.PI / 180;

/** Due ossa da A a B, col gomito dalla parte di `verso`; se B è lontano si tirano, non si staccano. */
export function dueOssa(A: P, B: P, l1: number, l2: number, verso: P): number[] {
  const ab = [0, 1, 2].map((i) => B[i] - A[i]);
  const D = Math.hypot(...ab) || 1e-6;
  const k = Math.max(1, D / (l1 + l2 - 0.5));
  const a = clamp((l1 * l1 * k * k - l2 * l2 * k * k + D * D) / (2 * D), -l1 * k, l1 * k);
  const h = Math.sqrt(Math.max(0, l1 * l1 * k * k - a * a));
  const u = ab.map((v) => v / D);
  const p = u[0] * verso[0] + u[1] * verso[1] + u[2] * verso[2];
  const l = u.map((v, i) => verso[i] - v * p);
  const n = Math.hypot(...l) || 1e-6;
  return [0, 1, 2].map((i) => A[i] + u[i] * a + (l[i] / n) * h);
}

/** 0,0 = il naso; longitudine + alla sinistra dell'animale (a destra di chi guarda), latitudine + in su. */
export class Cranio {
  constructor(readonly sfere: readonly P[]) {}
  static verso(lon: number, lat: number): number[] {
    const a = lon * G;
    const b = lat * G;
    return [Math.sin(a) * Math.cos(b), -Math.sin(b), Math.cos(a) * Math.cos(b)];
  }
  /** dove il raggio dal centro della testa esce dalla pelle */
  pelle(lon: number, lat: number, fuori = 1.005): number[] {
    const d = Cranio.verso(lon, lat);
    let m = 0;
    for (const [x, y, z, r] of this.sfere) {
      const b = x * d[0] + y * d[1] + z * d[2];
      const q = b * b - (x * x + y * y + z * z - r * r);
      if (q > 0) m = Math.max(m, b + Math.sqrt(q));
    }
    return d.map((v) => v * m * fuori);
  }
  /** strisce e macchie: [longitudine, latitudine] dei punti, larghezza, capi */
  righe(H: Terna, S: readonly Striscia[], toppa = new Toppa()): Toppa {
    for (const [punti, larga, capi = [0.12, 0]] of S) {
      const C = curva(punti, 6);
      const n = C.length - 1;
      let prima: { l: number[]; r: number[]; v: number } | null = null;
      C.forEach(([lon, lat], i) => {
        const p = this.pelle(lon, lat);
        const a = this.pelle(C[Math.max(0, i - 1)][0], C[Math.max(0, i - 1)][1]);
        const b = this.pelle(C[Math.min(n, i + 1)][0], C[Math.min(n, i + 1)][1]);
        const d = Cranio.verso(lon, lat);
        const t = [0, 1, 2].map((j) => b[j] - a[j]);
        const f = [d[1] * t[2] - d[2] * t[1], d[2] * t[0] - d[0] * t[2], d[0] * t[1] - d[1] * t[0]];
        const l = Math.hypot(...f) || 1;
        const u = lerp(capi[0] * 0.5, 1 - capi[1] * 0.5, i / n);
        const h = (larga / 2) * Math.pow(Math.sin(Math.PI * clamp(u, 0.001, 0.999)), 0.62);
        const q = (k: number) => H.pro([0, 1, 2].map((j) => p[j] + (f[j] / l) * h * k));
        const ora = { l: q(1), r: q(-1), v: H.gira(d)[2] };
        if (prima && prima.v + ora.v > 0) toppa.quadro([prima.l, ora.l, ora.r, prima.r]);
        prima = ora;
      });
    }
    return toppa;
  }
  /**
   * Le parti chiare di sotto: `bordo` è [longitudine, latitudine] del loro confine di sopra, da una
   * parte (l'altra è allo specchio); oltre `nuca` gradi si stringono, di spalle non si vedono.
   */
  sotto(H: Terna, bordo: readonly P[], nuca = 66, toppa = new Toppa()): Toppa {
    const su = curva(bordo, 9);
    for (const d of [-1, 1]) {
      const R = su.map(([lon, lat]) =>
        Array.from({ length: 15 }, (_, j) => {
          const la = lerp(lat, lerp(-89, -30, clamp((lon - nuca) / 36)), Math.pow(j / 14, 0.8));
          return { q: H.pro(this.pelle(lon * d, la)), v: H.gira(Cranio.verso(lon * d, la))[2] };
        }),
      );
      for (let i = 0; i + 1 < R.length; i++)
        for (let j = 0; j < 14; j++) {
          const Q = [R[i][j], R[i + 1][j], R[i + 1][j + 1], R[i][j + 1]];
          if (Q.reduce((k, q) => k + q.v, 0) > -0.1) toppa.quadro(Q.map((q) => q.q));
        }
    }
    return toppa;
  }
}
