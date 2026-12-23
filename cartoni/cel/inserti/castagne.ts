// Una manciata di castagne che salta e rotola (ep06). (x, y) è dove toccano terra per la prima volta, `u` i
// secondi da quel tocco; prima di 0 stanno cadendo. Dopo circa tre secondi sono ferme.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { TAU, clamp, dado } from "../motore/numeri";
import { ombretta } from "../luoghi/soglia/comune/figurina";
import { foglio } from "../luoghi/soglia/comune/girata";

export interface DatiCastagne {
  x: number;
  y: number;
  u: number;
  quante?: number;
  seme?: number;
}
/** Una castagna: `an` gira, 0 con la punta in su. Alla scala 1 è larga 40. */
export function castagna(pn: Penna, x: number, y: number, s: number, an: number, tinta = 0): void {
  const g = foglio(x, y, s, an);
  pezzo(pn, new Forma().poli(g.Q([[0, -22], [8, -15], [18, -7], [20, 4], [14, 14], [0, 17], [-14, 14], [-20, 4], [-18, -7], [-8, -15]])), { base: tinta > 0.5 ? "#8a4526" : "#743820", ink: "#2c140c", w: pn.w * 0.75, luce: [3 * s, -4 * s], deco: (c) => {
    c.fillStyle = "#c89a68";
    c.fill(new Forma().poli(g.tondo(0, 17, 15, 6, 14)).p);
    tratto(c, g.Q([[-9, -7], [-12, 0], [-10, 7]]), 4 * s, "rgba(255,226,184,.75)");
  } });
}
function castagne(pn: Penna, { x, y, u, quante = 9, seme = 1 }: DatiCastagne): void {
  const r = dado(seme * 71 + 3);
  const tutte = Array.from({ length: quante }, () => {
    const [verso, dietro, forte, tardi, giro, tinta] = [r() * 2 - 1, (r() - 0.5) * 70, r(), r() * 0.16, r() * TAU, r()];
    const t = u - tardi;
    let alto = 0;
    if (t < 0) alto = Math.min(1400, 520 * -t + 900 * t * t);
    else {
      // i salti: ognuno la metà di quello prima
      let v = 300 + forte * 220;
      let q = t;
      while (v > 34) {
        const d = (2 * v) / 1500;
        if (q < d) {
          alto = v * q - 750 * q * q;
          break;
        }
        q -= d;
        v *= 0.5;
      }
    }
    // rotola, e l'attrito la ferma
    const via = t > 0 ? verso * (190 + forte * 160) * (1 - Math.exp(-t * 1.5)) : 0;
    return { x: x + verso * 26 + via, y: y + dietro, alto, an: giro + via / 20 + Math.min(0, t) * 5, tinta };
  }).sort((a, b) => a.y - b.y);
  for (const q of tutte) ombretta(pn.c, q.x, q.y + 2, 26, 7, 0.6 * clamp(1 - q.alto / 260));
  for (const q of tutte) castagna(pn, q.x, q.y - 17 - q.alto, 1, q.an, q.tinta);
}
export const inserto: Inserto<DatiCastagne> = { id: "castagne", disegna: castagne };
