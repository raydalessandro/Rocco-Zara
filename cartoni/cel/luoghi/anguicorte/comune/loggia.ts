// La loggia della corte: in alto il sole, sotto l'ombra. Pilastri squadrati, mai un arco (ep11).

import type { NomeLuce } from "../../../motore/contratti";
import { mix } from "../../../motore/numeri";
import { tono } from "../../../attrezzi/mondo/tavolozza";
import { GRIGIA, NOBILE, muraglia, palazzo } from "./citta";

type C = CanvasRenderingContext2D;
export interface Loggia {
  da: number;
  a: number;
  /** il piano dove sta la corte, e la piazza */
  piano: number;
  terra: number;
  cima: number;
  passo: number;
  seme: number;
}
export function loggia(c: C, l: NomeLuce, o: Loggia): void {
  const t = tono(l);
  const { da, a, piano, terra, cima, passo } = o;
  // la parete in fondo al piano di sopra, al sole
  palazzo(c, l, { x: (da + a) / 2, y: piano, w: a - da, h: piano - cima, seme: o.seme, piani: 1, rango: 1 });
  // sotto: l'ombra
  c.fillStyle = t("#34333f");
  c.fillRect(da, piano, a - da, terra - piano + 20);
  muraglia(c, l, { da, a, alto: () => piano + 40, fondo: terra + 16, corso: 54, seme: o.seme + 1, tinta: ["#2f303b", "#434450", "#585a66"], gelo: 0 });
  const g = c.createLinearGradient(0, piano, 0, terra);
  g.addColorStop(0, "rgba(26,26,38,.72)");
  g.addColorStop(1, "rgba(26,26,38,.4)");
  c.fillStyle = g;
  c.fillRect(da, piano, a - da, terra - piano + 16);
  const pil = (x: number, w: number, y0: number, y1: number, T: readonly [string, string, string], s: number) => {
    muraglia(c, l, { da: x - w / 2, a: x + w / 2, alto: () => y0, fondo: y1, corso: w * 0.8, seme: o.seme + s, tinta: [...T], gelo: 0 });
    c.fillStyle = "rgba(38,36,52,.32)";
    c.fillRect(x + w * 0.24, y0, w * 0.26, y1 - y0);
    c.fillStyle = t(mix(T[1], T[2], 0.7));
    for (const y of [y0, y1 - 24]) c.fillRect(x - w * 0.62, y, w * 1.24, 24);
  };
  for (let x = da + passo / 2, i = 0; x < a; x += passo, i++) {
    pil(x, 104, piano + 50, terra + 14, GRIGIA, 20 + i);
    pil(x, 62, cima + 96, piano, NOBILE, 60 + i);
  }
  // la soletta e il parapetto basso: il bordo dove corre Bissa
  for (const [y, h, col, sp] of [[cima + 60, 44, "#efe9da", 26], [piano, 58, "#e9e2d1", 34]] as const) {
    c.fillStyle = "rgba(30,30,44,.42)";
    c.fillRect(da - sp, y + h, a - da + 2 * sp, 26);
    c.fillStyle = t(col);
    c.fillRect(da - sp, y, a - da + 2 * sp, h);
    c.fillStyle = t("#fffaf0");
    c.fillRect(da - sp, y, a - da + 2 * sp, 10);
  }
  // lassù il sole
  c.save();
  c.globalCompositeOperation = "soft-light";
  c.fillStyle = "rgba(255,214,140,.62)";
  c.fillRect(da, cima, a - da, piano - cima + 58);
  c.restore();
}
