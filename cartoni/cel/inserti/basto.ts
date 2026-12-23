// Il basto vuoto che cade e resta a terra (ep11, il posto di blocco di `anguicorte_lontana`): lo stesso del pupazzo
// mulo. (x, y) è dove finisce, a terra. `scala` è quella dell'attore: 1 è grande come addosso al mulo.
// `giu` 0 è ancora all'altezza della schiena … 1 è a terra, piegato su un fianco.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { clamp } from "../motore/numeri";
import { ombretta } from "../luoghi/soglia/comune/figurina";
import { foglio } from "../luoghi/soglia/comune/girata";

export interface DatiBasto {
  x: number;
  y: number;
  scala?: number;
  giu?: number;
}
function basto(pn: Penna, { x, y, scala = 1, giu = 1 }: DatiBasto): void {
  // le misure sono quelle di cast/mulo, che è disegnato a 1,95
  const s = 1.95 * scala;
  const u = clamp(giu);
  // cade per tre quarti del tempo, poi un rimbalzo piccolo e si posa
  const cade = clamp(u / 0.7);
  const dopo = clamp((u - 0.7) / 0.3);
  const alto = (1 - cade * cade) * 188 + Math.sin(Math.PI * dopo) * 12 * (1 - dopo * 0.4);
  const an = -0.16 * cade * cade + 0.09 * Math.sin(Math.PI * dopo);
  ombretta(pn.c, x, y, (84 - alto * 0.1) * s, 11 * s, 0.6 * clamp(1 - alto / 230));
  const g = foglio(x, y - (alto + 38) * s, s, an);
  const w = pn.w * 0.9;
  const asse = (a: readonly number[], b: readonly number[], r: number, base: string) => pezzo(pn, new Forma().gusci(g.B([[a[0], a[1], r], [b[0], b[1], r]])), { base, w, ink: "#2b2521", luce: [2 * s, -3 * s], forza: 0.8, deco: (c) => tratto(c, g.Q([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + r * 0.2], b]), pn.w * 0.6, "rgba(60,38,22,.55)", [0.1, 0.1]) });
  // il fianco lontano, la coperta, il fianco vicino
  for (const z of [-38, 38]) asse([z - 7, -46], [z + 16, 24], 5.5, "#6e4d31");
  asse([-42, 14], [66, 14], 4.6, "#6e4d31");
  pezzo(pn, new Forma().poli(g.Q([[-52, -18], [52, -18], [60, 22], [50, 30], [-54, 30], [-60, 22]])), { base: "#a5674a", w, ink: "#2b2521", luce: [4 * s, -5 * s], deco: (c) => { c.fillStyle = "#b8805c"; c.fill(new Forma().poli(g.Q([[-45, -14], [45, -14], [51, 18], [-51, 18]])).p); } });
  asse([-58, -22], [58, -22], 5, "#6e4d31");
  for (const z of [-38, 38]) asse([z + 9, -46], [z - 7, 29], 5.5, "#8a6440");
  for (const h of [-2, 18]) asse([-54, h], [54, h], 4.6, "#6e4d31");
  // la cinghia slacciata
  tratto(pn.c, g.Q([[20, 26], [34, 38], [62, 36], [78, 42]]), 7 * s, "#2b2521", [1, 0.6]);
  tratto(pn.c, g.Q([[20, 26], [34, 38], [62, 36], [77, 41.5]]), 5 * s, "#6a4a30", [1, 0.6]);
}
export const inserto: Inserto<DatiBasto> = { id: "basto", disegna: basto };
