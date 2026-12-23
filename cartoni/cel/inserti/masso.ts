// cartoni/cel/inserti/masso.ts — un masso tondo posato dove serve: ci si salta sopra. La cima la dà `sopra`.
import type { Inserto, NomeLuce, Penna, Fotogramma } from "../motore/contratti";
import { contesto, tela } from "../motore/inchiostro";
import { type MassoTondo, cima, massoTondo } from "../luoghi/vespro/comune/sassi";

/** Dove poggiano le zampe sul masso, in x. */
export const sopra = (m: MassoTondo, x: number): number => Math.round(cima(m, x)) + 12;

/** Dipinto una volta per luce: la pietra non si muove. */
const fatti = new Map<string, HTMLCanvasElement>();
function masso(pn: Penna, m: MassoTondo, f: Fotogramma): void {
  const luce: NomeLuce = f.fondale;
  const chiave = JSON.stringify([luce, m]);
  const [w, h, x0, y0] = [Math.ceil(m.w * 1.4), Math.ceil(m.h * 1.3 + 160), m.x - m.w * 0.7, m.y - m.h * 1.3];
  let k = fatti.get(chiave);
  if (!k) {
    k = tela(w, h);
    const c = contesto(k);
    c.translate(-x0, -y0);
    massoTondo(c, luce, m);
    fatti.set(chiave, k);
  }
  pn.c.drawImage(k, x0, y0);
}
export const inserto: Inserto<MassoTondo> = { id: "masso", disegna: masso };
