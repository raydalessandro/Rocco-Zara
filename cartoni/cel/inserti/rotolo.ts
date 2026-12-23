// Il Cordone arrotolato tra le corde da lavoro, da vicino (ep09 s05, s12). `arrotola` 0…1: da steso a terra
// verso destra a tutto in cerchio. `perso` 0…1: gli altri rotoli scendono attorno e davanti, e non si trova più.
// (x, y) è il centro del rotolo, a terra. Va davanti al terzo carico di `aperto_crocevia`.
import type { Inserto, Penna } from "../motore/contratti";
import { type P, TAU, clamp, dado, lerp, liscio } from "../motore/numeri";
import { ombretta } from "../luoghi/soglia/comune/figurina";
import { type Fibra, nodo, treccia } from "./corda";
import { LAVORO } from "./funi";

export interface DatiRotolo {
  x: number;
  y: number;
  scala?: number;
  arrotola?: number;
  perso?: number;
}
const [A, B, GIRI, R] = [168, 62, 4, 17];
/** La corda del rotolo, a pezzi: ogni mezzo giro da dietro e poi quello davanti. */
function giri(x: number, y: number, quanti: number, a: number, b: number, r: number): P[][] {
  const out: P[][] = [];
  const passo = r / a;
  for (let m = 0; m < quanti * 2; m++) {
    const fine = Math.min(m + 1, quanti * 2);
    const P: P[] = [];
    // si parte da destra e si gira: prima dietro, poi davanti
    for (let u = m * Math.PI - passo; u <= fine * Math.PI + passo; u += passo) {
      const k = 1 + 0.03 * Math.sin(u * 1.7);
      P.push([x + Math.cos(u) * a * k, y - Math.sin(u) * b * k - (u / TAU) * r * 1.55]);
    }
    if (P.length > 2) out.push(P);
  }
  return out;
}
function rotolo(pn: Penna, { x, y, scala: s = 1, arrotola = 1, perso = 0 }: DatiRotolo): void {
  const { c } = pn;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const Q = { ...pn, w: pn.w / s };
  const lavoro = (dx: number, dy: number, da: number, seme: number, k: number) => {
    const u = clamp((perso - da) / 0.3);
    if (u <= 0) return;
    const su = (1 - u * u) * 420;
    const r = dado(seme);
    const K: Fibra = seme % 2 ? LAVORO : { fibra: "#b59c70", scura: "#7a6543", chiara: "#dcc89c", ink: "#3a2c20" };
    ombretta(c, dx, dy + 14, 210 * k, 74 * k, 0.45 * u);
    for (const P of giri(dx, dy - su, 3 + Math.floor(r() * 2), A * k, B * k, R * k)) treccia(Q, P, R * k, 1, K);
  };
  // quelli dietro
  lavoro(-150, -86, 0, 11, 0.95);
  lavoro(170, -78, 0.14, 12, 1);
  const g = clamp(arrotola) * GIRI;
  ombretta(c, 0, 14, 220, 78, 0.5 * liscio(clamp(arrotola * 4)));
  // il pezzo ancora steso, che si accorcia
  const resta = (1 - clamp(arrotola)) * GIRI * TAU * A * 0.7;
  const giro = giri(0, 0, g, A, B, R);
  const ultimo = giro.length ? giro[giro.length - 1] : [[A, 0]];
  const capo = ultimo[ultimo.length - 1];
  for (const P of giro) treccia(Q, P, R);
  if (resta > 40) {
    const n = Math.ceil(resta / R);
    // dal rotolo scende a terra e si allontana, un poco storto
    const P = Array.from({ length: n + 1 }, (_, i): P => {
      const d = (i / n) * resta;
      const k = liscio(clamp(d / 260));
      return [lerp(capo[0], A + d, k) + (1 - k) * d * 0.5, lerp(capo[1], 26 + Math.sin(d * 0.006) * 24, k)];
    });
    ombretta(c, A + resta / 2, 42, resta * 0.56, 26, 0.35);
    treccia(Q, P, R);
  }
  // due nodi che si vedono, sul davanti: è così che lo si riconosce
  if (g >= 1.8) for (const [n, u] of [[3, 0.64], [6, 0.36]]) nodo(Q, Math.cos(-u * Math.PI) * A, Math.sin(u * Math.PI) * B - 1.8 * R * 1.55 + 4, n, 0);
  // e quelli che gli vanno davanti
  lavoro(-206, 44, 0.34, 13, 0.98);
  lavoro(212, 52, 0.5, 14, 0.94);
  lavoro(6, 92, 0.7, 15, 1.04);
  c.restore();
}
export const inserto: Inserto<DatiRotolo> = { id: "rotolo", disegna: rotolo };
