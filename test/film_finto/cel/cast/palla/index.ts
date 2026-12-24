import type { PosaBase, Pupazzo } from "../../../../../cartoni/cel/motore/contratti";
import { Forma, pezzo } from "../../../../../cartoni/cel/motore/inchiostro";
import { TAU, clamp } from "../../../../../cartoni/cel/motore/numeri";

export const pupazzo: Pupazzo<PosaBase> = {
  id: "palla",
  scala: 1,
  disegna(pn, o, p) {
    const c = pn.c;
    const [R, yaw] = [90 * o.s, p.yaw ?? 0];
    const y = o.y - R - Math.abs(Math.sin(p.passo ?? 0)) * 20 * o.s;
    pezzo(pn, new Forma().poli(Array.from({ length: 48 }, (_, i) => [o.x + R * Math.cos((i / 48) * TAU), y + R * Math.sin((i / 48) * TAU)])), { base: "#c8553d" });
    // il muso sta sulla sfera: gira con lei, si stringe di lato e di spalle non c'è
    const segno = (lato: number, su: number, largo: number, alto: number) => {
      const davanti = Math.cos(yaw + lato);
      if (davanti <= 0.05) return;
      c.fillStyle = "#2b2018";
      c.beginPath();
      c.ellipse(o.x + Math.sin(yaw + lato) * R * 0.92, y + su * o.s, largo * o.s * clamp(davanti), alto * o.s, 0, 0, TAU);
      c.fill();
    };
    segno(-0.3, -15, 9, 9);
    segno(0.3, -15, 9, 9);
    segno(0, 25, 14, 3 + 14 * (p.bocca ?? 0));
  },
};
