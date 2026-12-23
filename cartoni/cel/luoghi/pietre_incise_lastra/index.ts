// La lastra grande da vicino: ci si posano la fascia, il nodo vecchio, la corda; i cerchi sono
// quelli delle Coppelle, uno per uno (ep08 s13, s19-s24, s27).

import type { Luogo } from "../../motore/contratti";
import { CERCHI, type Lastra, aria, lastra, massoTondo, strati } from "../pietre_incise/comune/cima";

const W = 4600;
const H = 1800;
/** Chi sta alla lastra ha le zampe a TERRA, dietro il suo bordo; le cose si posano a PIANO.y. */
export const TERRA = 1200;
export const LASTRA: Lastra = { x: 2300, y: 1450, a: 1500, b: 262, spessore: 84, seme: 1101, cerchi: CERCHI };
/** Dove si posano la fascia dell'orso e, accanto, il nodo della Leonessa: lontano dai cerchi. */
export const PIANO = { fascia: [1990, 1296], nodo: [2620, 1300], y: 1300 } as const;

export const luogo: Luogo = {
  id: "pietre_incise_lastra",
  misura: { w: W, h: H, cx: 2300, cy: 1000, z0: 0.72, zMin: 0.61 },
  terra: () => TERRA,
  strati: strati(W, H, 11, (x) => 1060 + Math.sin(x * 0.0021) * 14, (c, l) => {
    for (const [x, y, w, h] of [[340, 1150, 300, 270], [4200, 1140, 330, 300]]) massoTondo(c, l, { x, y, w, h, seme: x });
    lastra(c, l, LASTRA);
  }),
  aria,
};
