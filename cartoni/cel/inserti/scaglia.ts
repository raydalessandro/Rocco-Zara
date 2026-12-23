// La scaglia del fuoco dei Laghi, da vicino, tra le foglie: verde, piccola, inconfondibile (ep06 s15).
// (x, y) è il suo centro; alla scala 1 è larga 150 e il nido di foglie 420. `lampo` 0…1: la luce del mattino
// ci passa sopra una volta, da sinistra a destra. Non fa luce da sola.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, TAU, clamp, curva, dado, lerp, mix } from "../motore/numeri";
import { foglio } from "../luoghi/soglia/comune/girata";

export interface DatiScaglia {
  x: number;
  y: number;
  scala?: number;
  lampo?: number;
}
/** Una foglia secca, con la sua costa. */
export function fogliaSecca(pn: Penna, x: number, y: number, s: number, an: number, seme: number): void {
  const r = dado(seme);
  const g = foglio(x, y, s, an);
  const base = mix(["#b8763a", "#9a5d30", "#c99a4e", "#8a7a44"][Math.floor(r() * 4)], "#a87a44", 0.2);
  const l = 24 + r() * 8;
  pezzo(pn, new Forma().poli(curva(g.Q([[-62, 0], [-30, -l * 0.8], [6, -l], [38, -l * 0.6], [66, 4], [36, l * 0.7], [2, l], [-32, l * 0.7]]), 4, true)), { base, ink: "#3c2516", w: pn.w * 0.8, luce: [4 * s, -5 * s], deco: (c) => {
    tratto(c, g.Q([[-64, 0], [0, -2], [62, 4]]), 3.4 * s, "rgba(74,42,22,.7)", [1, 0.2]);
    for (const u of [-34, -10, 14, 36]) for (const d of [-1, 1]) tratto(c, g.Q([[u, 0], [u + 10, d * l * 0.45], [u + 17, d * l * 0.75]]), 2 * s, "rgba(74,42,22,.5)", [0.8, 0]);
  } });
}
/** La scaglia da sola: una goccia larga, verde d'acqua fonda, con gli anelli di quando cresceva. */
export function soloScaglia(pn: Penna, x: number, y: number, s: number, an: number, lampo = 0): void {
  const g = foglio(x, y, s, an);
  const giro = (k: number): P[] => curva(g.Q([[-74, 4], [-50, -40], [2, -56], [52, -38], [76, 2], [44, 42], [0, 58], [-46, 44]].map(([a, b]) => [a * k - (1 - k) * 52, b * k])), 5, true);
  pezzo(pn, new Forma().poli(giro(1)), { base: "#2f8a5e", ink: "#143226", luce: [7 * s, -9 * s], ombra: "rgb(150,170,176)", deco: (c) => {
    for (const [k, col] of [[0.84, "#38a06c"], [0.62, "#55b783"], [0.4, "#86d0a0"]] as const) {
      c.fillStyle = col;
      c.fill(new Forma().poli(giro(k)).p);
    }
    for (const k of [0.92, 0.73, 0.51]) { const G = giro(k); tratto(c, G.slice(Math.floor(G.length * 0.18), Math.floor(G.length * 0.92)), 2.6 * s, "rgba(16,62,46,.5)", [0.2, 0.2]); }
    const u = clamp(lampo);
    if (u > 0 && u < 1) {
      const m = lerp(-120, 120, u);
      c.fillStyle = `rgba(244,255,232,${0.8 * Math.sin(Math.PI * u)})`;
      c.fill(new Forma().poli(g.Q([[m - 20, -70], [m + 12, -70], [m - 8, 70], [m - 40, 70]])).p);
    }
    tratto(c, g.Q([[-34, -33], [0, -44], [34, -31]]), 7 * s, "rgba(238,255,236,.75)");
  } });
}
function scaglia(pn: Penna, { x, y, scala: s = 1, lampo = 0 }: DatiScaglia): void {
  const r = dado(641);
  // il nido: prima le foglie larghe sotto, poi la scaglia, poi due che la coprono appena
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * TAU + r() * 0.5;
    const d = i < 10 ? 1 : 0.5;
    fogliaSecca(pn, x + Math.cos(a) * 138 * d * s, y + Math.sin(a) * 66 * d * s + 12 * s, s * (1.1 + r() * 0.3), a + (r() - 0.5) * 0.9, 650 + i);
  }
  pn.c.fillStyle = "rgba(40,26,20,.4)";
  pn.c.fill(new Forma().poli(foglio(x - pn.luce.lato * 8 * s, y + 12 * s, s, -0.16).tondo(0, 0, 78, 56)).p);
  soloScaglia(pn, x, y, s, -0.16, lampo);
  fogliaSecca(pn, x - 88 * s, y + 52 * s, s * 1.1, 0.5, 671);
  fogliaSecca(pn, x + 92 * s, y + 50 * s, s, 2.7, 674);
}
export const inserto: Inserto<DatiScaglia> = { id: "scaglia", disegna: scaglia };
