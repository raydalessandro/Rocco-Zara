// cartoni/cel/inserti/corda.ts — la corda di Toraki, da vicino: nodi fitti fino a metà, poi il liscio (p.4, p.18).
//
// Sta sopra la pietra (o dove si vuole): (x, y) è il suo mezzo. Si srotola da sinistra
// a destra. La zampa che la legge è `zampa`: `puntoCorda` e `NODI` dicono dove passare.

import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, TAU, clamp, curva, dado, lerp, liscio } from "../motore/numeri";

export interface DatiCorda {
  x: number;
  y: number;
  /** quanto è srotolata, 0…1 (il resto sta arrotolato in fondo) */
  srotolata?: number;
  /** quale nodo si abbassa sotto la zampa (indice), e quanto (0…1) */
  premuto?: number;
  forza?: number;
  /** la corda tesa da uno strappo, 0…1: il liscio si raddrizza, i nodi non si muovono di forma */
  tira?: number;
  /** i nodi fatti in scena da Brénta, di spago verde di lago, col loro posto lungo la corda e quanto sono fatti (0 niente, 0.6 avvolti, 1 stretti) */
  nuovi?: readonly NodoNuovo[];
}
export interface NodoNuovo {
  u: number;
  fatto: number;
}

export interface Fibra {
  fibra: string;
  scura: string;
  chiara: string;
  ink: string;
}
export const SPAGO: Fibra = { fibra: "#6f9187", scura: "#466259", chiara: "#aac6ba", ink: "#24322f" };
export const CO: Fibra = { fibra: "#b8965f", scura: "#7f6139", chiara: "#e0c490", ink: "#3b2a1c" };
/** mezza lunghezza, e raggio della corda */
const MEZZA = 860;
const R = 19;

/** Dove stanno gli otto nodi lungo la corda (0…1): tutti nella prima metà. */
export const NODI: readonly number[] = [0.045, 0.104, 0.168, 0.226, 0.291, 0.35, 0.413, 0.47];

/** Dove va il nodo di Brénta: subito dopo l'ultimo di Toraki. */
export const NODO_BRENTA = 0.545;

/** Un punto della corda, 0…1, rispetto al suo mezzo. `tira` è lo stesso dei dati. */
export const puntoCorda = (u: number, tira = 0): [number, number] => [lerp(-MEZZA, MEZZA, u) * (1 + tira * 0.012), (Math.sin(u * 5.6 + 0.5) * 34 + Math.sin(u * 11 + 1) * 9) * (1 - tira * 0.86) + (u - 0.5) * -26];

/** Una corda a trefoli lungo i punti (uno ogni raggio, circa). */
export function treccia(pn: Penna, Q: readonly P[], r: number, forza = 1, K = CO): void {
  pezzo(pn, new Forma().catena(Q.map((q) => [q[0], q[1], r])), {
    base: K.fibra,
    ink: K.ink,
    luce: [0, -r * 0.55],
    forza,
    deco: (c) => {
      for (let i = 1; i + 1 < Q.length; i++) {
        const [a, b] = [Q[i - 1], Q[i + 1]];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const dx = (b[0] - a[0]) / l;
        const dy = (b[1] - a[1]) / l;
        const p = (u: number, v: number): P => [Q[i][0] + dx * u - dy * v, Q[i][1] + dy * u + dx * v];
        // i trefoli: una S per giro, col suo filo chiaro
        tratto(c, [p(-r * 0.75, r), p(-r * 0.2, r * 0.25), p(r * 0.2, -r * 0.25), p(r * 0.75, -r)], r * 0.2, K.scura, [0.6, 0.6]);
        tratto(c, [p(-r * 0.2, r * 0.5), p(r * 0.18, 0), p(r * 0.5, -r * 0.62)], r * 0.2, K.chiara);
      }
    },
  });
}

/** Quello che ogni nodo tiene stretto: una piuma, un ciuffo, una scorza, un filo di giunco… */
function pegno(pn: Penna, x: number, y: number, n: number): void {
  const { c } = pn;
  const a = -1.75 + ((n * 37) % 10) * 0.07;
  const q = (l: number, v: number): P => [x + Math.cos(a) * l - Math.sin(a) * v, y + Math.sin(a) * l + Math.cos(a) * v];
  const w = pn.w * 0.8;
  if (n % 4 === 0) {
    const F = new Forma().poli(curva([q(18, 0), q(44, 11), q(82, 9), q(104, 0), q(78, -9), q(42, -9)], 6, true));
    pezzo(pn, F, { base: n ? "#5d6f86" : "#efe6d2", w, ink: CO.ink, luce: [3, -4], deco: (c) => tratto(c, [q(18, 0), q(60, 1), q(102, 0)], 3, CO.ink, [0.8, 0]) });
  } else if (n % 4 === 1) {
    for (const v of [-16, -8, 0, 8, 15]) {
      tratto(c, [q(16, v * 0.4), q(44, v * 0.8), q(66 - Math.abs(v) * 0.7, v * 1.6)], 10 + w * 2, CO.ink, [0.8, 0]);
    }
    for (const v of [-16, -8, 0, 8, 15]) tratto(c, [q(16, v * 0.4), q(44, v * 0.8), q(66 - Math.abs(v) * 0.7, v * 1.6)], 9, n > 4 ? "#e9dfcb" : "#8d5f3e", [0.8, 0]);
  } else if (n % 4 === 2) {
    const F = new Forma().poli([q(14, -13), q(48, -17), q(61, -5), q(56, 12), q(34, 17), q(14, 12)]);
    pezzo(pn, F, { base: n > 4 ? "#9c4e36" : "#7a5f45", w, ink: CO.ink, luce: [4, -5], deco: (c) => { for (const v of [-7, 3]) tratto(c, [q(16, v), q(36, v + 2), q(56, v)], 3, "rgba(40,26,18,.6)"); } });
  } else {
    for (const [v, l] of [[-6, 84], [6, 66]]) {
      tratto(c, [q(12, v), q(l * 0.6, v * 2.4), q(l, v * 1.4)], 7 + w * 2, CO.ink, [0.9, 0.3]);
      tratto(c, [q(12, v), q(l * 0.6, v * 2.4), q(l, v * 1.4)], 7, "#8ea05a", [0.9, 0.3]);
    }
  }
}

/** Uno degli otto nodi di Toraki, col suo pegno. */
export function nodo(pn: Penna, x: number, y: number, n: number, giu: number): void {
  const r = dado(400 + n);
  const k = (1.0 + r() * 0.14) * (1 - giu * 0.07);
  const s = r() < 0.5 ? -1 : 1;
  pegno(pn, x, y - 8, n);
  // tre giri: due di lato, uno sopra che li chiude
  const giro = (P: readonly P[], raggio: number) =>
    treccia(pn, curva(P.map(([a, b]) => [x + a * k * s * (1 + giu * 0.06), y + b * k]), 5), raggio * k);
  giro([[-24, 27], [-32, 2], [-20, -25]], 15);
  giro([[24, 26], [31, 0], [20, -26]], 15);
  giro([[-17, -28], [-2, -8], [6, 12], [16, 29]], 17);
}

/** Il nodo da pescatori che si fa: prima i giri, larghi, poi si stringe e restano i capi corti. */
function nodoNuovo(pn: Penna, x: number, y: number, { fatto }: NodoNuovo): void {
  const giri = clamp(fatto / 0.6);
  const st = liscio(clamp((fatto - 0.6) / 0.4));
  if (giri <= 0) return;
  const K = SPAGO;
  const ro = 9.5;
  // i giri si avvicinano e si schiacciano sulla corda
  const n = 4;
  const passo = lerp(25, 15.5, st);
  const alto = lerp(46, 29, st);
  // i capi: lunghi e molli finché si lavora, corti quando è stretto
  const capo = lerp(150, 46, st);
  const x0 = -((n - 1) / 2) * passo;
  if (giri > 0.12) treccia(pn, curva([[x + x0 - 6, y - alto + 4], [x + x0 - 22, y - alto - capo * 0.4], [x + x0 - 8, y - alto - capo]], 7), ro, 1, K);
  for (let i = 0; i < n; i++) {
    const k = clamp(giri * n - i);
    if (k <= 0) continue;
    const dx = x + x0 + i * passo;
    const P = curva([[dx - 10, y - alto + 5], [dx - 3, y - alto * 0.42], [dx + 4, y + alto * 0.4], [dx + 11, y + alto - 5]], 5);
    treccia(pn, P.slice(0, Math.max(3, Math.ceil(P.length * k))), ro, 1, K);
  }
  if (giri >= 1) treccia(pn, curva([[x - x0 + 7, y + alto - 5], [x - x0 + 24, y + alto + capo * 0.4], [x - x0 + 12, y + alto + capo]], 7), ro, 1, K);
  // il giro che chiude, di traverso sopra gli altri
  if (st > 0.15) {
    const l = (x0 - 12) * clamp(st * 1.3);
    treccia(pn, curva([[x + l, y + 13], [x + l * 0.35, y - 1], [x - l * 0.35, y + 3], [x - l, y - 12]], 6), ro * 1.08, 1, K);
  }
}

function corda(pn: Penna, { x, y, srotolata = 1, premuto = -1, forza = 0, tira = 0, nuovi = [] }: DatiCorda): void {
  const { c } = pn;
  const fine = clamp(srotolata, 0.02, 1);
  const passi = Math.max(3, Math.round(104 * fine));
  const Q = Array.from({ length: passi + 1 }, (_, i) => {
    const p = puntoCorda((i / passi) * fine, tira);
    return [p[0] + x, p[1] + y];
  });
  const L = pn.luce.lato;
  // l'ombra sulla pietra
  const ombra = (f: Path2D) => {
    c.save();
    c.translate(-L * 9, 13);
    c.globalCompositeOperation = "multiply";
    c.fillStyle = "rgba(112,92,104,.62)";
    c.fill(f);
    c.restore();
  };
  ombra(new Forma().catena(Q.filter((_, i) => i % 3 === 0 || i === passi).map((q) => [q[0], q[1], R])).p);
  // il capo sfilacciato
  for (const v of [-9, -3, 4, 10]) tratto(c, [[Q[0][0] + 6, Q[0][1] + v * 0.7], [Q[0][0] - 24, Q[0][1] + v * 1.3], [Q[0][0] - 46 + Math.abs(v), Q[0][1] + v * 2.2]], 7, v % 2 ? CO.scura : CO.fibra, [1, 0]);
  treccia(pn, Q, R);
  NODI.forEach((u, n) => {
    if (u > fine) return;
    const p = puntoCorda(u, tira);
    const giu = n === premuto ? forza : 0;
    const f = new Path2D();
    f.ellipse(x + p[0], y + p[1], 46, 38, 0, 0, TAU);
    ombra(f);
    nodo(pn, x + p[0], y + p[1] + giu * 3, n, giu);
  });
  for (const N of nuovi) {
    if (N.u > fine || N.fatto <= 0) continue;
    const p = puntoCorda(N.u, tira);
    const f = new Path2D();
    f.ellipse(x + p[0], y + p[1], 40, 34, 0, 0, TAU);
    ombra(f);
    nodoNuovo(pn, x + p[0], y + p[1], N);
  }
  // quello che è ancora arrotolato: una chiocciola che rimpicciolisce
  if (fine < 0.995) {
    const resto = 1 - fine;
    const grande = R + 118 * Math.sqrt(resto);
    const e = Q[passi];
    const cx = e[0];
    const cy = e[1] - grande + R;
    const f = new Path2D();
    f.ellipse(cx, cy, grande, grande * 0.94, 0, 0, TAU);
    ombra(f);
    const gira = fine * 16;
    for (let ro = grande - R; ro > 4; ro -= R * 1.75) {
      const n = Math.max(8, Math.round(ro / 5));
      treccia(pn, Array.from({ length: n + 1 }, (_, i) => {
        const a = Math.PI / 2 + gira + (i / n) * TAU;
        const q = ro - (i / n) * R * 0.5;
        return [cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.94];
      }), R, 0.6);
    }
  } else {
    const e = Q[passi];
    for (const v of [-8, -2, 5, 10]) tratto(c, [[e[0] - 6, e[1] + v * 0.7], [e[0] + 20, e[1] + v * 1.2], [e[0] + 40 - Math.abs(v), e[1] + v * 2]], 7, v % 2 ? CO.scura : CO.fibra, [1, 0]);
  }
}

export const inserto: Inserto<DatiCorda> = { id: "corda", disegna: corda };
