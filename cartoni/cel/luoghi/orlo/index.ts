// L'Orlo da lontano: le creste, il mercato in fila sul filo della roccia, il Mare di Dentro in
// fondo, e il pendio che scende all'acqua, dove ogni rumore va e torna (ep06 s01, s08, s20).

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { profilo } from "../../attrezzi/mondo/natura";
import { aria } from "../../attrezzi/mondo/tempesta";
import { massoTondo } from "../vespro/comune/sassi";
import { type Merce, banco } from "../forterocca/comune/banchi";
import { abetaia } from "../forterocca/comune/monti";
import { muro } from "../forterocca/comune/pietra";
import { pianoDiRoccia } from "./comune/cresta";
import { fondoDelMare } from "./comune/mare";

const W = 5200;
const H = 1800;
export const TERRA = 1330;
const alto = profilo([[-40, 1190], [900, 1220], [2000, 1236], [3200, 1230], [4300, 1206], [W + 40, 1170]]);
const poggio = profilo([[1300, 1300], [1640, 1130], [1900, 1060], [2400, 960], [3100, 900], [4000, 880], [4700, 850], [W + 60, 800]]);
const spunto = profilo([[620, 1300], [820, 1090], [1000, 1010], [1380, 1002], [1520, 1060], [1800, 1130], [2100, 1240]]);
/** La sporgenza dei due stambecchi: ci si mettono due figure piccole, a p 0.6. */
export const STAMBECCHI = { x: 1190, y: 1016 } as const;

export const luogo: Luogo = {
  id: "orlo",
  misura: { w: W, h: H, cx: 2500, cy: 900, z0: 0.64, zMin: 0.61 },
  terra: () => TERRA,
  strati: [
    ...fondoDelMare({ w: W, h: H, or: 620, seme: 5, nubi: 1 }),
    {
      id: "poggio",
      p: 0.6,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        pianoDiRoccia(c, l, { da: 620, a: 2100, alto: spunto, fondo: 1420, seme: 3501, erba: 0.9 });
        muro(c, l, { da: 2560, a: 4900, alto: (x) => poggio(x) - 24, fondo: 980, corso: 16, seme: 3505, vecchio: 1 });
        pianoDiRoccia(c, l, { da: 1300, a: W, alto: poggio, fondo: 1420, seme: 3503, erba: 0.9 });
        // i banchi in fila, piccoli
        const M: Merce[] = ["castagne", "ceste", "frutta", "corde", "ceste", "castagne", "frutta"];
        const T = [["#a9502f", "#f0dcae"], ["#5f7f8c", "#e9dfc2"], ["#c79a45", "#f3e6c2"], ["#6d7f63", "#e9dcb6"]] as const;
        for (let i = 0; i < 9; i++) {
          const x = 2620 + i * 262;
          c.save();
          c.translate(x, poggio(x) + 46);
          c.scale(0.33, 0.33);
          banco(c, l, { x: 0, y: 0, w: 620, seme: 3509 + i, merce: M[i % 7], tinte: T[i % 4] });
          c.restore();
        }
        abetaia(c, l, { pts: [[1400, 1330], [2000, 1170], [2900, 1130], [4000, 1110], [W + 40, 1060]], base: 1440, seme: 3511, velo: 0.06, scala: 1.3, fitto: 0.7 });
        return k;
      },
    },
    {
      id: "ciglio",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        pianoDiRoccia(c, l, { da: 0, a: W, alto, fondo: H, seme: 3513, erba: 0.9 });
        for (const [x, w, h] of [[420, 210, 180], [4700, 260, 230], [4380, 120, 90]]) massoTondo(c, l, { x, y: alto(x) + 50, w, h, seme: 3515 + x });
        return k;
      },
    },
  ],
  aria,
};
