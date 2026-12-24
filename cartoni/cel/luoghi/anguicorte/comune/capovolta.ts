// Le due pietre che si leggono girando la testa: la nuvola che piove all'insù, e la lastra del
// palazzo (ep10 s12, s18). Il quadro intero si dipinge una volta; il luogo lo mostra com'è, e
// l'inserto `capovolta` lo gira.

import type { NomeLuce } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { dado, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { ANTICA, GRIGIA, NOBILE, frammento, gelata, muraglia, segno } from "./citta";

/** Il lato del quadro, e il suo centro: la camera sta lì (z da 0,75 in su, così girando non si vedono gli angoli). */
export const LATO = 3400;
export type Pietra = "nuvola" | "lastra";
const fatti = new Map<string, HTMLCanvasElement>();
export function quadro(che: Pietra, l: NomeLuce): HTMLCanvasElement {
  const chiave = che + l;
  let k = fatti.get(chiave);
  if (k) return k;
  k = tela(LATO, LATO);
  const c = contesto(k);
  const m = LATO / 2;
  const t = tono(l);
  if (che === "nuvola") {
    muraglia(c, l, { da: -20, a: LATO + 20, alto: () => -20, fondo: LATO + 20, corso: 236, seme: 6601, tinta: [...GRIGIA] });
    frammento(c, l, { x: m, y: m, w: 1180, h: 800, che: "nuvola", seme: 6603, R: 370, dy: 40 });
  } else {
    // liscia come acqua ferma: riflessi larghi, nessun giunto
    const r = dado(6605);
    c.fillStyle = t(mix(NOBILE[2], ANTICA[2], 0.3));
    c.fillRect(0, 0, LATO, LATO);
    for (let i = 0; i < 2600; i++) {
      const y = r() * LATO;
      const u = Math.sin(y * 0.004 + 1) * 0.5 + 0.5;
      pennellata(c, r() * LATO, y, 260 + r() * 300, 30, 0, t(mix(mix("#c4bda9", "#f7f1df", u), TAVOLOZZE[l].riflesso, 0.12)), r, 0.3);
    }
    if (gelata(l)) for (let i = 0; i < 160; i++) pennellata(c, r() * LATO, r() * LATO, 300, 12, 0, t("#ffffff"), r, 0.3);
  }
  fatti.set(chiave, k);
  return k;
}
/** I segni sotto il liscio della lastra: capovolti anche loro. `forza` 0…1: quanto si vedono. */
export function segniDellaLastra(c: CanvasRenderingContext2D, l: NomeLuce, forza: number): void {
  if (forza <= 0) return;
  c.save();
  c.translate(LATO / 2, LATO / 2);
  c.rotate(Math.PI);
  segno(c, l, "spirale", 540, forza);
  for (const [x, y, che, R] of [[-1050, -330, "nuvola", 330], [1050, -300, "spirale", 300], [-1010, 470, "spirale", 260], [1020, 500, "onda", 330]] as const) {
    c.save();
    c.translate(x, y);
    segno(c, l, che, R, forza);
    c.restore();
  }
  c.restore();
}
