import type { PosaBase, Pupazzo } from "../../../../../cartoni/cel/motore/contratti";
import { TAU } from "../../../../../cartoni/cel/motore/numeri";

export const pupazzo: Pupazzo<PosaBase> = {
  id: "palla",
  scala: 1,
  disegna(pn, o, p) {
    const c = pn.c;
    const y = o.y - 90 * o.s - Math.abs(Math.sin(p.passo ?? 0)) * 20 * o.s;
    const x = o.x + Math.sin(p.yaw ?? 0) * 45 * o.s;
    c.fillStyle = "#c8553d";
    c.strokeStyle = "#2b2018";
    c.lineWidth = pn.w * 2;
    c.beginPath();
    c.arc(o.x, y, 90 * o.s, 0, TAU);
    c.fill();
    c.stroke();
    c.fillStyle = "#2b2018";
    for (const k of [-24, 24]) {
      c.beginPath();
      c.arc(x + k * o.s, y - 15 * o.s, 9 * o.s, 0, TAU);
      c.fill();
    }
    c.beginPath();
    c.ellipse(x, y + 25 * o.s, 14 * o.s, (3 + 14 * (p.bocca ?? 0)) * o.s, 0, 0, TAU);
    c.fill();
  },
};
