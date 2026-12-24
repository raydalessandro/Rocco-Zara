// Rivalba da lontano: le case sull'acqua, e dietro il colle con le pietre vecchie contro il cielo.

import type { Strato } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { dado } from "../../../motore/numeri";
import { nebbia } from "../../../attrezzi/mondo/lago";
import { conRiflesso } from "./acqua";
import { colle } from "./colli";
import { palafitta, passerella } from "./legni";
import { lenzuolo } from "./piena";
import { massoTondo } from "./sassi";

export interface Citta {
  w: number;
  h: number;
  p: number;
  /** la linea dell'acqua di questo strato */
  y: number;
  /** le case: x, larghezza. Le passerelle le uniscono quando sono vicine */
  case_: readonly (readonly [number, number])[];
  seme: number;
  /** la riva dietro le case, da x a x */
  boschi?: readonly (readonly [number, number, number])[];
}
export function citta(o: Citta): Strato {
  const { w, h, y } = o;
  return {
    id: `citta${o.p}`,
    p: o.p,
    dipingi(l) {
      const k = tela(w, h);
      conRiflesso(contesto(k), { w, h, y, giu: 210, forza: 0.62, schiaccia: 0.92 }, (d) => {
        for (const [a, b, alt] of o.boschi ?? []) {
          const m = (a + b) / 2;
          const L = b - a;
          colle(d, l, { pts: [[a, y - 4], [a + L * 0.16, y - alt * 0.5], [m - L * 0.14, y - alt], [m + L * 0.16, y - alt * 0.92], [b - L * 0.14, y - alt * 0.45], [b, y - 4]], base: y - 2, scala: 1.45, velo: 0.15, seme: o.seme + a, caldo: 0.12 });
        }
        for (let i = 0; i < o.case_.length - 1; i++) {
          const [x0, w0] = o.case_[i];
          const [x1, w1] = o.case_[i + 1];
          const s = Math.min(w0, w1) / 800;
          if (x1 - x0 < (w0 + w1) * 1.25) passerella(d, l, { da: x0 + w0 * 0.5, a: x1 - w1 * 0.5, y: y - 146 * s, acqua: y + 2, seme: o.seme + i, s, parapetto: true, fondo: 40 * s });
        }
        for (const [x, q] of o.case_) palafitta(d, l, { x, acqua: y + 2, w: q, seme: o.seme + x });
      });
      return k;
    },
    vivo(pn, f) {
      const P = f.meteo.piena ?? 0;
      if (P > 0) lenzuolo(pn, f, { da: 0, a: w, y: y + 30 - 66 * P, fondo: h, corrente: 30 * f.meteo.verso, forza: P * 5 });
      nebbia(pn, f, { da: -200, a: w + 200, y: y + 6, h: 130, seme: o.seme + 7, forza: 0.7 });
    },
  };
}

/** Il colle dietro Rivalba, con le Coppelle in cima, a `x`. */
export function colleDelleCoppelle(o: { w: number; h: number; p: number; x: number; y: number; alto: number }): Strato {
  return {
    id: "colle",
    p: o.p,
    dipingi(l) {
      const k = tela(o.w * 0.75, o.h * 0.75);
      const d = contesto(k);
      d.scale(0.75, 0.75);
      const { x, y, alto: a } = o;
      conRiflesso(d, { w: o.w, h: o.h, y, giu: 150, forza: 0.5, schiaccia: 0.9 }, (c) => {
        const r = dado(941);
        // prima le pietre, che il bosco sale a coprire al piede
        for (const [dx, w, h] of [[-190, 70, 62], [-112, 96, 84], [-16, 84, 66], [76, 104, 90], [168, 72, 58]]) massoTondo(c, l, { x: x + dx, y: y - a + 8 + Math.abs(dx) * 0.05, w, h: h * (0.9 + r() * 0.2), seme: 943 + dx, piatto: 0.6 });
        colle(c, l, { pts: [[x - 1150, y - 4], [x - 820, y - a * 0.3], [x - 480, y - a * 0.72], [x - 250, y - a * 0.97], [x, y - a], [x + 250, y - a * 0.96], [x + 520, y - a * 0.7], [x + 900, y - a * 0.34], [x + 1300, y - 4]], base: y, scala: 1.1, velo: 0.26, seme: 947, caldo: 0.02 });
      });
      return k;
    },
  };
}
