// Le Pietre Incise, tutte insieme: si arriva dal ciglio e le lastre sono lì, coricate nel sole (ep08 s12-s18, s26-s29).

import type { Luogo } from "../../motore/contratti";
import { CERCHI, type Lastra, aria, lastra, massoTondo, strati } from "./comune/cima";

export { P_SENTIERO, SENTIERO } from "./comune/cima";
const W = 6000;
const H = 1800;
export const TERRA = 1290;
/** La lastra grande, e quelle attorno. Le figure stanno appena dietro il loro bordo. */
export const GRANDE: Lastra = { x: 3300, y: 1390, a: 860, b: 150, spessore: 58, seme: 4911, cerchi: CERCHI };
export const ALTRE: readonly Lastra[] = [
  { x: 1500, y: 1236, a: 430, b: 62, spessore: 40, seme: 4913, cerchi: [[-0.3, 0, 0.24, 6], [0.38, 0.05, 0.26, 7]] },
  { x: 2300, y: 1206, a: 330, b: 44, spessore: 32, seme: 4915, cerchi: [[0, 0, 0, 1], [0, 0, 0.32, 8]] },
  { x: 4460, y: 1216, a: 420, b: 54, spessore: 38, seme: 4917, cerchi: [[0, 0, 0, 1], [0, 0, 0.3, 9], [0.64, 0, 0.12, 5]] },
  { x: 5360, y: 1270, a: 480, b: 74, spessore: 44, seme: 4919, cerchi: [[-0.36, 0, 0, 1], [-0.36, 0, 0.26, 8], [0.42, 0, 0.22, 7]] },
];
/** Il posto in disparte, dove si litiga: tra i due una striscia di pietra vuota (s15-s17). */
export const DISPARTE = { zara: 520, rocco: 1240, y: 1330 } as const;

export const luogo: Luogo = {
  id: "pietre_incise",
  misura: { w: W, h: H, cx: 3000, cy: 900, z0: 0.64, zMin: 0.61 },
  terra: () => TERRA,
  strati: strati(W, H, 9, (x) => 1130 + Math.sin(x * 0.0016 + 1) * 26 + Math.sin(x * 0.006) * 6, (c, l) => {
    for (const [x, y, w, h] of [[2760, 1160, 150, 110], [3900, 1156, 210, 190], [4120, 1166, 90, 60], [200, 1190, 260, 230], [5860, 1190, 240, 210]]) massoTondo(c, l, { x, y, w, h, seme: x });
    for (const L of [...ALTRE, GRANDE]) lastra(c, l, L);
  }),
  aria,
};
