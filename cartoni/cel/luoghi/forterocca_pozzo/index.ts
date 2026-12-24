// Il muro del pozzo grande, da vicino: tra i conci squadrati ce n'è uno più vecchio e più liscio,
// con cerchi piccoli e conche tonde (ep08 s04).

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { dado, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { blocco, lastrico, muro } from "../forterocca/comune/pietra";
import { segni } from "../forterocca/comune/segni";

const W = 4000;
const H = 1800;
export const TERRA = 1360;
/** La pietra più liscia: il centro della sua faccia, e quanto è grande. La zampa ci passa sopra. */
export const INCISA = { x: 2280, y: 890, w: 860, h: 430 } as const;

export const luogo: Luogo = {
  id: "forterocca_pozzo",
  misura: { w: W, h: H, cx: 2050, cy: 900, z0: 0.72, zMin: 0.61 },
  terra: () => TERRA,
  strati: [
    {
      id: "muro",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const r = dado(4501);
        muro(c, l, { da: -60, a: W + 60, alto: () => -80, fondo: 1250, corso: 214, seme: 4503, vecchio: 0.5 });
        const q = INCISA;
        const [x0, x1, y0, y1] = [q.x - q.w / 2, q.x + q.w / 2, q.y - q.h / 2, q.y + q.h / 2];
        c.fillStyle = t("#5b5552");
        c.fillRect(x0 - 12, y0 - 12, q.w + 24, q.h + 24);
        blocco(c, l, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], r, { tinta: ["#857d6e", "#b9ae94", "#d9cdb0"] });
        // liscia: passate larghe, dove le mani e il pelo l'hanno lucidata
        for (let i = 0; i < 160; i++) pennellata(c, q.x + (r() - 0.5) * q.w * 0.8, q.y + (r() - 0.5) * q.h * 0.8, 180, 26, (r() - 0.5) * 0.1, t(mix("#b5aa90", "#d8ccb0", r())), r, 0.22);
        segni(c, l, { x: q.x, y: q.y + 8, a: 400, b: 190, schiaccia: 0.72, cerchi: [[-0.2, 0, 0, 1], [-0.2, 0, 0.2, 7], [-0.2, 0, 0.42, 13], [0.62, 0.28, 0.14, 6], [0.66, -0.56, 0, 1], [-0.84, -0.62, 0, 1]] });
        lastrico(c, l, { da: 0, a: W, alto: () => 1236, fondo: H, seme: 4505, prima: 40, ultima: 110, erba: "#7f8a52" });
        const g = c.createLinearGradient(0, 1236, 0, 1330);
        g.addColorStop(0, "rgba(46,44,54,.45)");
        g.addColorStop(1, "rgba(46,44,54,0)");
        c.fillStyle = g;
        c.fillRect(0, 1236, W, 94);
        return k;
      },
    },
  ],
  aria,
};
