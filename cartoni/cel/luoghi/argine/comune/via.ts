// cartoni/cel/luoghi/argine/comune/via.ts — la Via del tributo sotto l'argine: ci passano l'orso e i muli, e laggiù
// si vede la diga, aperta (`argine_via`) o richiusa (`argine_via_chiuso`).

import type { Luogo } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { DURO, NEVE } from "../../../attrezzi/mondo/suolo";
import { aria } from "../../../attrezzi/mondo/tempesta";
import { nebbia } from "../../../attrezzi/mondo/lago";
import { massoTondo } from "../../vespro/comune/sassi";
import { BRECCIA, type Diga, acquaDiBreccia, dipingiDiga } from "./diga";
import { abetaia, fondoDeiMonti } from "../../forterocca/comune/monti";
import { muro } from "../../forterocca/comune/pietra";
import { sterrato } from "../../forterocca/comune/strada";
import { neve } from "../../neve_antica/comune/neve";

const W = 5000;
const H = 1800;
const S = 0.56;
const P0 = { x: 980, y: 400 } as const;
export const TERRA = 1330;
/** Dove si vede la breccia, sullo strato a p 0.6. */
export const LAGGIU = { x: P0.x + BRECCIA.x * S, y: P0.y + 800 * S, p: 0.6 } as const;

export const creaVia = (o: { id: string } & Diga): Luogo => ({
  id: o.id,
  misura: { w: W, h: H, cx: 2600, cy: 900, z0: 0.66, zMin: 0.61 },
  terra: () => TERRA,
  suolo: (_x, y) => (y > 1240 && y < 1520 ? DURO : NEVE), // la Via è sgombra, la neve è ai lati
  strati: [
    ...fondoDeiMonti({ w: W, h: H, or: 640, alti: 600, seme: 23, neve: 0.95, gelo: 1, nudo: true }),
    {
      id: "laggiu",
      p: LAGGIU.p,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        c.save();
        c.translate(P0.x, P0.y);
        c.scale(S, S);
        dipingiDiga(c, l, { stato: o.stato });
        c.restore();
        abetaia(c, l, { pts: [[0, 620], [500, 760], [1000, 900], [1300, 1060]], base: 1130, seme: 4201, velo: 0.08, scala: 1.3, gelo: 0.8 });
        neve(c, l, { da: 0, a: W, alto: (x) => 1066 + Math.sin(x * 0.004) * 12, fondo: 1400, seme: 4203 });
        return k;
      },
      vivo(pn, f) {
        if (o.stato === "breccia") {
          pn.c.save();
          pn.c.translate(P0.x, P0.y);
          pn.c.scale(S, S);
          acquaDiBreccia(pn, f, f.meteo.piena ?? 0);
          pn.c.restore();
        }
        nebbia(pn, f, { da: -200, a: W + 200, y: 1090, h: 130, seme: 4205, forza: 0.7 });
      },
    },
    {
      id: "via",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        neve(c, l, { da: 0, a: W, alto: (x) => 1170 + Math.sin(x * 0.005) * 9, fondo: H, seme: 4207 });
        muro(c, l, { da: 0, a: 1420, alto: (x) => 1100 + Math.sin(x * 0.02) * 6, fondo: 1200, corso: 36, seme: 4209, vecchio: 1, gelo: 1 });
        sterrato(c, l, { da: 0, a: W, alto: 1240, fondo: 1520, seme: 4211, gelo: 0.3 });
        for (const [x, y, w, h] of [[1640, 1216, 150, 120], [4560, 1220, 220, 190], [4330, 1226, 100, 76]]) massoTondo(c, l, { x, y, w, h, seme: x });
        return k;
      },
    },
  ],
  aria,
});
