// cartoni/cel/cast/rocco/tempo.ts — quello che il mondo gli fa addosso: l'acqua in cui sta, il fango, il fiato.
import type { Penna } from "../../motore/contratti";
import { tratto } from "../../motore/inchiostro";
import { TAU, clamp, dado, lerp, liscio, ondeggia } from "../../motore/numeri";
import { FANGO } from "./colori";
import type { Scheletro, Zampa } from "./scheletro";

// ------------------------------------------------------------------- acqua --
/** Un tratto di pelo d'acqua contro il corpo: punti [x, y, scala, quanto ci sbatte], da un capo all'altro. */
type Orlo = number[][];
interface Giro {
  /** tutto quello che sta sopra il pelo dell'acqua */
  sopra: Path2D;
  dietro: Orlo;
  davanti: Orlo;
}
export interface Riva {
  /** l'acqua arriva alla pancia: un giro solo, attorno a tutto. Se no, uno per zampa */
  tutto?: Giro;
  zampe?: Record<Zampa, Giro>;
}
/** Sotto questa altezza (unità di Rocco) l'acqua gli passa fra le zampe. */
const PANCIA = 122;

/** Il pelo dell'acqua attorno a lui, a `alta` da terra. Dove la corrente sbatte l'acqua sale. */
export function riva(S: Scheletro, alta: number, corrente: number, t: number): Riva {
  const giro = (x0: number, z0: number, largo: number, lungo: number, sale: number): Giro => {
    const N = 48;
    const centro = S.terra.pro([x0, -alta, z0]);
    const P = Array.from({ length: N }, (_, i) => {
      const a = (i / N) * TAU;
      const urto = Math.max(0, Math.cos(a) * Math.sign(corrente)) * Math.abs(corrente);
      const su = urto * (sale + 7 * ondeggia(t * 2.3 + Math.sin(a) * 2, 4)) + 3 * Math.sin(a * 4 + t * 3.1);
      const q = S.terra.pro([x0 + Math.cos(a) * largo, -alta - su, z0 + Math.sin(a) * lungo]);
      return [q[0], q[1], q[3], urto];
    });
    // i due capi sono i punti più a sinistra e più a destra; di mezzo giro, quello vicino passa più in basso o più avanti
    const capo = (k: number) => P.reduce((m, p, i) => (k * p[0] > k * P[m][0] ? i : m), 0);
    const [sx, dx] = [capo(-1), capo(1)];
    const arco = (da: number, a: number) => Array.from({ length: ((a - da + N) % N) + 1 }, (_, i) => P[(da + i) % N]);
    const uno = arco(sx, dx);
    const due = arco(dx, sx).reverse();
    const z = (Q: Orlo) => Q[Q.length >> 1][2];
    const [dietro, davanti] = z(uno) < z(due) ? [uno, due] : [due, uno];
    const sopra = new Path2D();
    const via = 4000 * S.terra.s;
    sopra.moveTo(centro[0] - via, centro[1] - via);
    sopra.lineTo(centro[0] - via, davanti[0][1]);
    for (const q of davanti) sopra.lineTo(q[0], q[1]);
    sopra.lineTo(centro[0] + via, davanti[davanti.length - 1][1]);
    sopra.lineTo(centro[0] + via, centro[1] - via);
    sopra.closePath();
    return { sopra, dietro, davanti };
  };
  if (alta >= PANCIA) return { tutto: giro(0, -40, 138, 236, 26) };
  const una = (z: Zampa) => {
    const [x, , zz] = S.ossa.find((o) => o.zampa === z)!.piede([0, 0, 4]);
    return giro(x, zz, 60, 60, 16);
  };
  return { zampe: { ds: una("ds"), as: una("as"), dd: una("dd"), ad: una("ad") } };
}

/** Disegna tagliando via quello che sta sott'acqua. */
export function fuoriDallAcqua({ c }: Penna, g: { sopra: Path2D } | undefined, fai: () => void): void {
  if (!g) return fai();
  c.save();
  c.clip(g.sopra);
  fai();
  c.restore();
}

/** La schiuma dove l'acqua lo tocca, e le strisce che la corrente si porta via. */
export function schiuma({ c }: Penna, S: Scheletro, P: Orlo, corrente: number, t: number): void {
  const s = S.terra.s;
  const r = dado(67);
  tratto(c, P, 9 * s, "rgba(40,56,66,.35)", [0.1, 0.1]);
  // il filo chiaro, rotto in pezzi che scorrono
  for (let i = 0; i < P.length - 3; i += 3) {
    const forza = 0.35 + 0.45 * Math.max(0, ondeggia(t * 0.9 + i, 9)) + P[i][3] * 0.4;
    tratto(c, P.slice(i, i + 4).map((q) => [q[0], q[1] + 3 * s]), (4 + 9 * P[i][3]) * s, `rgba(228,238,242,${Math.min(0.9, forza)})`, [0.2, 0.2]);
  }
  if (!corrente) return;
  const forza = Math.abs(corrente);
  const giu = S.terra.gira([-Math.sign(corrente), 0, 0]);
  for (const q of P) {
    // gli sbuffi dove sbatte
    for (let k = 0; k < 2; k++) {
      const u = (t * (0.9 + r() * 0.8) + r()) % 1;
      const dx = (r() - 0.5) * 34 * s;
      const alto = (12 + r() * 30) * s * q[3];
      if (q[3] < 0.25) continue;
      c.fillStyle = `rgba(236,243,246,${0.75 * (1 - u) * q[3]})`;
      c.beginPath();
      c.arc(q[0] + dx * (0.4 + u), q[1] - alto * Math.sin(u * Math.PI), (5.5 - 3 * u) * s, 0, TAU);
      c.fill();
    }
  }
  // le strisce, dai due capi verso valle
  for (const [k, q] of [P[0], P[P.length - 1]].entries())
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.55 + r()) % 1;
      const verso = (k ? 1 : -1) * 0.75 + giu[0] * 0.7;
      const l = (50 + r() * 70) * s;
      const x = q[0] + verso * (20 + u * 190) * s;
      const y = q[1] + (giu[2] * u * 46 + (r() - 0.4) * 26) * s;
      tratto(c, [[x, y], [x + verso * l * 0.5, y + 3 * s], [x + verso * l, y + giu[2] * 8 * s]], 4.5 * s, `rgba(228,238,242,${0.5 * forza * Math.sin(u * Math.PI)})`, [0, 0]);
    }
}

// ------------------------------------------------------------------- fango --
/** Il fango che gli è salito addosso: un bordo che cola, la crosta più chiara dove asciuga. */
export function fango(S: Scheletro, quanto: number): (c: CanvasRenderingContext2D) => void {
  const T = S.terra;
  const s = T.s;
  const o = T.pro([0, 0, 0]);
  const r = dado(23);
  const L = 520;
  const bordo: number[][] = [];
  for (let x = -L; x <= L; x += 26) bordo.push([o[0] + x * s, o[1] - (lerp(-30, 560, clamp(quanto)) + (r() - 0.5) * 60) * s]);
  const F = new Path2D();
  F.moveTo(o[0] - L * s, o[1] + 60 * s);
  bordo.forEach((q, i) => {
    const p = bordo[i - 1] ?? q;
    F.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  });
  F.lineTo(o[0] + L * s, o[1] + 60 * s);
  F.closePath();
  const croste = Array.from({ length: 90 }, () => [(r() - 0.5) * 2 * L, r() * 540, 8 + r() * 26, 0.35 + r() * 0.4, r() * 0.8 - 0.4, r()]);
  return (c) => {
    c.save();
    c.globalAlpha = 0.9;
    c.fillStyle = FANGO.scuro;
    c.fill(F);
    c.clip(F);
    for (const [x, y, a, k, giro, scelta] of croste) {
      c.globalAlpha = 0.2 + 0.3 * scelta;
      c.fillStyle = scelta > 0.35 ? FANGO.chiaro : FANGO.fondo;
      c.beginPath();
      c.ellipse(o[0] + x * s, o[1] - y * s, a * s, a * k * s, giro, 0, TAU);
      c.fill();
    }
    c.restore();
  };
}

// ------------------------------------------------------------------- fiato --
/** Una nuvoletta che esce dal naso, si allarga e sale. `u` 0…1. */
export function fiato({ c }: Penna, S: Scheletro, u: number): void {
  const H = S.testa;
  const da = H.pro([0, 62, 165]);
  const v = H.gira([0, 0.25, 1]);
  const s = H.s;
  const forza = 0.5 * liscio(clamp(u / 0.18)) * (1 - liscio(clamp((u - 0.35) / 0.65)));
  if (forza <= 0) return;
  const r = dado(11);
  for (let i = 0; i < 7; i++) {
    const via = (22 + u * 120 + i * 7 * u) * s;
    const x = da[0] + v[0] * via + (r() - 0.5) * (26 + 60 * u) * s;
    const y = da[1] + v[1] * via * 0.6 - u * u * 46 * s + (r() - 0.5) * (20 + 44 * u) * s;
    const a = (22 + u * (40 + r() * 26)) * s;
    const g = c.createRadialGradient(x, y, 0, x, y, a);
    g.addColorStop(0, `rgba(238,243,250,${forza * 0.6})`);
    g.addColorStop(1, "rgba(238,243,250,0)");
    c.fillStyle = g;
    c.fillRect(x - a, y - a, 2 * a, 2 * a);
  }
}
