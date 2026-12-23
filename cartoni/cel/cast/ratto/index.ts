// cartoni/cel/cast/ratto/index.ts — il ratto d'argine (ep12): due occhi tra le canne, che contano e spariscono.
//
// Non esce mai dall'ombra: si vedono gli occhi e, appena, una sagoma. `chiuso: 1` è sparito.
import type { Penna, PosaBase, Posto, Pupazzo } from "../../motore/contratti";
import { TAU, clamp } from "../../motore/numeri";

export interface PosaRatto extends PosaBase {
  /** gli occhi che vanno da uno all'altro, uno, due, 0…1 */
  conta?: number;
}
export const pupazzo: Pupazzo<PosaRatto> = {
  id: "ratto",
  scala: 1.3,
  disegna({ c }: Penna, { x, y, s, t }: Posto, posa: PosaRatto) {
    const via = clamp(posa.chiuso ?? 0);
    const giu = via * 26;
    const tondo = (px: number, py: number, rx: number, ry: number, col: string) => {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x + px * s, y + py * s, rx * s, Math.max(0.01, ry * s), 0, 0, TAU);
      c.fill();
    };
    c.save();
    c.globalAlpha *= 1 - via * via;
    const resp = Math.sin(t * 2.1) * 0.6;
    for (const [px, py, rx, ry] of [[0, -20 - resp, 27, 24], [-19, -44 - resp, 10, 11], [19, -44 - resp, 10, 11], [0, -12, 13, 11]]) tondo(px, py + giu, rx, ry, "rgba(34,30,26,.86)");
    const gx = posa.conta ? (Math.sin(t * 3.4) > 0 ? 1 : -1) * posa.conta : (posa.gx ?? 0);
    const apre = 1 - clamp(via * 1.6);
    for (const d of [-1, 1]) {
      tondo(d * 11, -27 - resp + giu, 8, 8 * apre, "#e8d79a");
      tondo(d * 11 + gx * 3, -27 - resp + giu, 4, 5 * apre, "#1b1613");
      tondo(d * 11 + gx * 3 - 1.4, -29 - resp + giu, 1.5, 1.5 * apre, "#fff8e0");
    }
    c.restore();
  },
};
