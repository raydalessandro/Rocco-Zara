// Qualcosa che brilla tra i sassi: una scheggia vera, col sole sopra. `u`: secondi da quando prende la luce.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { clamp } from "../motore/numeri";

export interface DatiLuccichio {
  x: number;
  y: number;
  u: number;
  /** 0 se Cècca l'ha già presa: restano i sassi */
  resta?: number;
}

function luccichio(pn: Penna, { x, y, u, resta = 1 }: DatiLuccichio): void {
  const { c } = pn;
  const w = pn.w * 0.8;
  const sasso = (dx: number, dy: number, a: number, b: number, col: string) =>
    pezzo(pn, new Forma().gusci([[x + dx - a * 0.45, y + dy, b], [x + dx + a * 0.45, y + dy + b * 0.12, b * 0.86], [x + dx, y + dy - b * 0.3, b * 0.9]]), { base: col, w, ink: "#3a3030", luce: [4, -6] });
  sasso(-34, -4, 30, 13, "#a39c90");
  sasso(30, -6, 26, 15, "#8f8a84");
  if (resta > 0) {
    const F = new Forma().poli([[x - 9, y - 6], [x - 2, y - 20], [x + 9, y - 13], [x + 7, y - 1], [x - 4, y + 2]]);
    pezzo(pn, F, { base: "#f2dfa4", w, ink: "#3a3030", forza: 0, deco: (c) => tratto(c, [[x + 9, y - 13], [x + 1, y - 7], [x - 4, y + 2]], 8, "#b98a3c", [0.8, 0.2]) });
    if (u > 0) {
      // il riflesso del sole: cresce, trema, cala
      const f = clamp(u / 0.12) * (0.55 + 0.45 * Math.cos(u * 7)) * (u < 0.25 ? 1.35 : 1);
      for (const [a, b] of [[1, 0], [0, 1], [0.5, 0.5], [0.5, -0.5]]) {
        const l = (a && b ? 17 : 38) * f;
        const n = Math.hypot(a, b);
        tratto(c, [[x + 2 - (a / n) * l, y - 13 - (b / n) * l], [x + 2, y - 13], [x + 2 + (a / n) * l, y - 13 + (b / n) * l]], 6.5 * f, "#fffbe8");
      }
    }
  }
  sasso(6, 7, 34, 10, "#b3aa9a");
}

export const inserto: Inserto<DatiLuccichio> = { id: "luccichio", disegna: luccichio };
