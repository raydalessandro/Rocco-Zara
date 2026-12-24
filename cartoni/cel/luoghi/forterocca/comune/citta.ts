// Forterocca a gradoni: case strette attorno alle conche, e il fiume che salta di vasca in vasca.

import type { Fotogramma, NomeLuce, Penna } from "../../../motore/contratti";
import { clamp, dado, lerp } from "../../../motore/numeri";
import { pennellata, sfuma } from "../../../motore/pittura";
import { albero } from "../../../attrezzi/mondo/natura";
import { TAVOLOZZE } from "../../../attrezzi/mondo/tavolozza";
import { type Salto, salto, saltoVivo } from "./salti";
import { CALCE, OCRA, casa, muro, torre } from "./pietra";

type C = CanvasRenderingContext2D;

export interface Gradone {
  /** il piano della vasca e delle case */
  y: number;
  /** fin dove arriva la città, da una parte e dall'altra del centro */
  da: number;
  a: number;
  /** la vasca: centro e mezza larghezza */
  vasca: number;
  mezza: number;
  /** larghezza di una casa */
  casa: number;
}
export interface Citta {
  gradoni: readonly Gradone[];
  /** dove finisce l'ultimo muro */
  fondo: number;
  seme: number;
  gelo?: number;
  /** le torri: x, gradone, larghezza, altezza */
  torri?: readonly (readonly [number, number, number, number])[];
}
export const saltiDi = (o: Citta): Salto[] =>
  o.gradoni.map((g, i) => {
    const giu = o.gradoni[i + 1];
    return { x: g.vasca + (giu ? clamp(giu.vasca - g.vasca, -g.mezza * 0.4, g.mezza * 0.4) : 0), w: g.mezza * 1.3, y0: g.y - 1, y1: giu ? giu.y - 4 : o.fondo, seme: o.seme + 300 + i, apre: 1.1 };
  });

export function citta(c: C, luce: NomeLuce, o: Citta): void {
  const r = dado(o.seme);
  const T = TAVOLOZZE[luce];
  const S = saltiDi(o);
  o.gradoni.forEach((g, i) => {
    const giu = o.gradoni[i + 1];
    const y1 = giu ? giu.y : o.fondo;
    const sopra = i ? g.y - o.gradoni[i - 1].y : g.casa * 1.9;
    for (const [tx, ti, tw, th] of o.torri ?? []) if (ti === i) torre(c, luce, { x: tx, y: g.y + 4, w: tw, h: th, seme: o.seme + tx, campana: true, gelo: o.gelo });
    for (let x = g.da + g.casa * 0.5; x < g.a - g.casa * 0.4; ) {
      const w = g.casa * (0.78 + r() * 0.5);
      const h = Math.min(w * (0.75 + r() * 0.6), sopra * (0.62 + r() * 0.42));
      const [intonaco, vuoto] = [r(), r()];
      // sopra la vasca niente case; ogni tanto un orto, o un albero
      if (Math.abs(x - g.vasca) > g.mezza + w * 0.56) {
        if (vuoto < 0.13) albero(c, luce, vuoto < 0.05 ? "abete" : "betulla", x, g.y + 4, g.casa * 1.25, o.seme + Math.round(x));
        else casa(c, luce, { x, y: g.y + 3, w, h, seme: o.seme + Math.round(x) + i * 7, porta: h > w * 0.62, gelo: o.gelo, tinta: intonaco < 0.34 ? CALCE : intonaco < 0.5 ? OCRA : undefined });
      }
      x += w * (0.98 + r() * 0.34);
    }
    // il muro che tiene la vasca
    muro(c, luce, { da: g.da - 20, a: g.a + 20, alto: () => g.y, fondo: y1 + 4, corso: clamp(g.casa * 0.17, 8, 40), seme: o.seme + 100 + i, vecchio: 0.7, gelo: o.gelo, bagnato: (x) => clamp(1.5 - Math.abs(x - S[i].x) / (S[i].w * 0.75)) });
    // l'acqua ferma dietro l'orlo: arriva fino al muro di sopra, dove cade il salto prima
    const ry = g.mezza * 0.15;
    c.save();
    c.beginPath();
    c.moveTo(g.vasca - g.mezza * 0.9, g.y - ry);
    c.lineTo(g.vasca + g.mezza * 0.9, g.y - ry);
    c.lineTo(g.vasca + g.mezza * 1.02, g.y + 3);
    c.lineTo(g.vasca - g.mezza * 1.02, g.y + 3);
    c.closePath();
    c.fillStyle = sfuma(T.acqua, 0.6);
    c.fill();
    c.clip();
    for (let j = 0; j < g.mezza * 0.4; j++) pennellata(c, g.vasca + (r() * 2 - 1) * g.mezza, g.y - r() * ry, 30 + r() * 40, 2.4, 0, r() < 0.5 ? T.riflesso : sfuma(T.acqua, lerp(0.4, 1, r())), r, 0.5);
    c.restore();
    // l'orlo di pietra, basso, aperto solo dove l'acqua salta
    const orlo = g.y - ry * 0.42;
    for (const d of [-1, 1]) {
      const [x0, x1] = [S[i].x + d * S[i].w * 0.5, g.vasca + d * g.mezza * 1.12];
      if ((x1 - x0) * d > 6) muro(c, luce, { da: Math.min(x0, x1), a: Math.max(x0, x1), alto: () => orlo, fondo: g.y + ry * 0.5, corso: ry * 0.46, seme: o.seme + 200 + i + d, vecchio: 0.2, tinta: CALCE, gelo: o.gelo });
    }
    salto(c, luce, S[i]);
  });
}
export function cittaViva(pn: Penna, f: Fotogramma, o: Citta): void {
  for (const s of saltiDi(o)) saltoVivo(pn, f, s);
}
