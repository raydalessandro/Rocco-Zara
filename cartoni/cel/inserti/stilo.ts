// Lo stilo d'osso di chi conta (ep11). (x, y) è la punta; `angolo` è dove sta il manico: 0 = in su, positivo = a
// destra. Alla scala 1 è lungo 230.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { foglio } from "../luoghi/soglia/comune/girata";

export interface DatiStilo {
  x: number;
  y: number;
  angolo?: number;
  scala?: number;
}
export function stilo(pn: Penna, { x, y, angolo = 0.6, scala: s = 1 }: DatiStilo): void {
  const g = foglio(x, y, s, angolo);
  pezzo(pn, new Forma().arto(g.B([[0, -2, 1.6], [0, -30, 6], [-1, -80, 9.5], [1, -160, 8.5], [0, -206, 9], [0, -222, 12]])), { base: "#dccfb0", ink: "#3a2d22", luce: [3 * s, -4 * s], deco: (c) => {
    tratto(c, g.Q([[2, -24], [3, -110], [2, -196]]), 3 * s, "rgba(255,252,238,.9)");
    // la punta scurita, e tre tacche sul manico
    tratto(c, g.Q([[0, 0], [0, -26]]), 13 * s, "rgba(66,46,36,.75)", [1, 0]);
    for (const u of [-176, -186, -196]) tratto(c, g.Q([[-13, u], [0, u + 2], [13, u]]), 3 * s, "rgba(74,54,38,.8)", [0.5, 0.5]);
  } });
}
export const inserto: Inserto<DatiStilo> = { id: "stilo", disegna: stilo };
