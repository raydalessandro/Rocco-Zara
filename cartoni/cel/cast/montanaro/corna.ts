// Le corna dello stambecco: ad arco, con gli anelli. Un anello, un inverno.
import type { Penna } from "../../motore/contratti";
import { tratto } from "../../motore/inchiostro";
import { type P, type Terna, curva3, lerp } from "../../motore/numeri";

export interface Corna {
  lunghe: number;
  grosse: number;
  anelli: number;
  /** quale anello è più scuro, contando da sotto (1…); 0 nessuno */
  scuro: number;
  /** quanto sporgono gli anelli */
  segno: number;
  colore: string;
  ombra: string;
}
const ARCO: readonly P[] = [[10, -24, 4], [13, -52, 10], [18, -88, 4], [25, -116, -22], [32, -124, -58], [37, -112, -90], [39, -94, -108]];
const via = (k: Corna, d: number) => curva3(ARCO.map(([a, b, z]) => [d * a, -24 + (b + 24) * k.lunghe, 4 + (z - 4) * k.lunghe]), 8);
const posto = (k: Corna, i: number) => lerp(0.1, 0.8, i / (k.anelli - 1));
/** Dov'è l'anello `n` (da 1, anche a metà: 2.5) del corno `d`, nella testa: sul davanti del corno. */
export function anello(k: Corna, n: number, d: number): number[] {
  const Q = via(k, d);
  const q = Q[Math.round(posto(k, Math.max(0, Math.min(k.anelli - 1, n - 1))) * (Q.length - 1))];
  return [q[0], q[1] - 5, q[2] + 8];
}

export function corno(pn: Penna, H: Terna, w: number, d: number, k: Corna): void {
  const { c } = pn;
  const Q = via(k, d).map((p) => H.pro(p));
  const s = H.s;
  const lar = (u: number) => lerp(17, 5, Math.pow(u, 1.2)) * k.grosse * s;
  const n = Q.length - 1;
  tratto(c, Q, (u) => lar(u) + w * 2, "#2a221c", [0.95, 0.25]);
  tratto(c, Q, lar, k.colore, [0.95, 0.25]);
  tratto(c, Q.map((q, i) => [q[0] - pn.luce.lato * lar(i / n) * 0.27, q[1] + lar(i / n) * 0.2]), (u) => lar(u) * 0.42, k.ombra, [0.9, 0.2]);
  for (let i = 0; i < k.anelli; i++) {
    const u = posto(k, i);
    const j = Math.round(u * n);
    const [a, b] = [Q[Math.max(0, j - 1)], Q[Math.min(n, j + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.5 * s) continue;
    const e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const r = (lar(u) / 2) * (1 + 0.24 * k.segno);
    const qui = Q[j];
    const riga = (sposta: number, piega: number) => [-1, 0, 1].map((v) => [qui[0] - e[1] * r * v + e[0] * (sposta + piega * (1 - v * v)), qui[1] + e[0] * r * v + e[1] * (sposta + piega * (1 - v * v))]);
    const scuro = i + 1 === k.scuro;
    const alto = 5.6 * k.segno * k.grosse * s * lerp(1, 0.6, u);
    tratto(c, riga(0, 2 * s), alto + w * 1.3, "#2a221c", [0.7, 0.7]);
    tratto(c, riga(0, 2 * s), alto, scuro ? "#3a2f29" : k.colore, [0.7, 0.7]);
    if (!scuro) tratto(c, riga(-alto * 0.15, 2 * s).map((q) => [q[0], q[1] - alto * 0.12]), alto * 0.35, "rgba(255,244,220,.45)", [0.2, 0.2]);
  }
}
