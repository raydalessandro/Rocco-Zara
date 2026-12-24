// Le Pietre Incise: la cima piatta, le lastre grandi coricate, e segni dappertutto. La mano è
// quella delle Coppelle: stessa lastra, stessi cerchi (ep08).

import type { Luogo, NomeLuce, Strato } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { type P, curva, dado, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { type Lastra, lastra } from "../../coppelle/comune/lastra";
import { nebbia } from "../../../attrezzi/mondo/lago";
import { profilo } from "../../../attrezzi/mondo/natura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { aria } from "../../../attrezzi/mondo/tempesta";
import { massoTondo } from "../../vespro/comune/sassi";
import { pianoDiRoccia } from "../../orlo/comune/cresta";
import { fondoDelMare } from "../../orlo/comune/mare";

type C = CanvasRenderingContext2D;
export const CERCHI = [[0, 0, 0, 1], [0, 0, 0.2, 7], [0, 0, 0.42, 13], [-0.68, 0.1, 0.13, 6], [0.7, -0.05, 0.13, 6]] as const;
/** Il sentiero da cui si arriva, giù nella valle: da vicino a lontano (piano "lontano", p = P_SENTIERO). */
export const P_SENTIERO = 0.5;
export const SENTIERO: readonly P[] = curva([[1900, 1230], [1560, 1150], [1180, 1106], [1300, 1062], [1640, 1040], [1720, 1012], [1560, 990]], 10);

export function strati(w: number, h: number, seme: number, alto: (x: number) => number, sopra: (c: C, l: NomeLuce) => void): Strato[] {
  return [
    ...fondoDelMare({ w, h, or: 640, seme, nubi: 6 }),
    {
      id: "valle",
      p: P_SENTIERO,
      dipingi(l) {
        const k = tela(w, h);
        const c = contesto(k);
        const t = tono(l);
        const T = TAVOLOZZE[l];
        const r = dado(4901);
        const q = profilo([[-40, 940], [900, 1000], [1700, 980], [2600, 1010], [3400, 970], [w + 40, 900]]);
        c.fillStyle = mix(t("#76875a"), T.foschia.colore, 0.16);
        c.beginPath();
        c.moveTo(0, h);
        for (let x = 0; x <= w; x += 20) c.lineTo(x, q(x));
        c.lineTo(w, h);
        c.fill();
        for (let i = 0; i < w * 1.1; i++) {
          const x = r() * w;
          pennellata(c, x, q(x) + 4 + r() * 420, 40 + r() * 60, 9, (r() - 0.5) * 0.3, mix(t(r() < 0.24 ? "#cfc2a4" : mix("#5b7446", "#b7ad66", r())), T.foschia.colore, 0.16), r, 0.45);
        }
        for (let i = 1; i < SENTIERO.length; i++) {
          const [p, z] = [SENTIERO[i], SENTIERO[i - 1]];
          const g = 6 + ((p[1] - 980) / 250) * 24;
          for (let j = 0; j < 3; j++) pennellata(c, (p[0] + z[0]) / 2, p[1] + (j - 1) * g * 0.3, 16 + g, g * 0.5, Math.atan2(p[1] - z[1], p[0] - z[0]), mix(t(mix("#c8b48c", "#eadbb4", r())), T.foschia.colore, 0.12), r, 0.8);
        }
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: w + 200, y: 1010, h: 120, seme: 4903, forza: 0.4 }),
    },
    {
      id: "cima",
      p: 1,
      dipingi(l) {
        const k = tela(w, h);
        const c = contesto(k);
        pianoDiRoccia(c, l, { da: 0, a: w, alto, fondo: h, seme: 4905 + seme, erba: 0.8, tinta: ["#948b7c", "#e6dabd"] });
        sopra(c, l);
        return k;
      },
    },
  ];
}
export type { Lastra, Luogo };
export { aria, lastra, massoTondo };
