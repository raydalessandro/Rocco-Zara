// Una scaglia di cera da vicino, come quelle del ripiano di `anguicorte_ombra` (ep11 s06, s20). (x, y) è il suo
// centro; alla scala 1 è alta 560. `fatto` 0…1: i graffi compaiono in fila. Non sono lettere e non si leggono.
// `punta` 1: si vede la punta che incide, sul graffio di adesso.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, clamp, curva, dado, lerp } from "../motore/numeri";
import { foglio } from "../luoghi/soglia/comune/girata";
import { stilo } from "./stilo";

export interface DatiScagliaCera {
  x: number;
  y: number;
  scala?: number;
  fatto?: number;
  punta?: number;
}
const r0 = dado(1187);
/** I graffi: cinque file, da sinistra a destra. */
const GRAFFI: readonly P[][] = Array.from({ length: 5 }, (_, i) =>
  Array.from({ length: i < 3 ? 7 : i < 4 ? 5 : 3 }, (_, j, n = i < 3 ? 7 : i < 4 ? 5 : 3): P[] => {
    const [a, b] = [(j - (n - 1) / 2) * 38 + (r0() - 0.5) * 10, -170 + i * 72 + (r0() - 0.5) * 8];
    const [d, l] = [(r0() - 0.5) * 26, 26 + r0() * 20];
    return [[a - d / 2, b - l / 2], [a + (r0() - 0.5) * 8, b], [a + d / 2, b + l / 2]];
  }),
).flat();

function scagliaCera(pn: Penna, { x, y, scala: s = 1, fatto = 1, punta = 0 }: DatiScagliaCera): void {
  const { c } = pn;
  const g = foglio(x, y, s);
  const giro = (k: number, dx = 0, dy = 0) => curva(g.Q([[0, 278], [-92, 176], [-172, 20], [-190, -130], [-128, -246], [0, -276], [128, -246], [190, -130], [172, 20], [92, 176]].map(([a, b]) => [a * k + dx, b * k + dy])), 6, true);
  c.fillStyle = "rgba(20,18,30,.4)";
  c.fill(new Forma().poli(giro(1.02, -pn.luce.lato * 16, 14)).p);
  pezzo(pn, new Forma().poli(giro(1)), { base: "#c3b48f", ink: "#3f3427", luce: [16 * s, -18 * s], deco: (q) => {
    q.fillStyle = "#ddd0ad";
    q.fill(new Forma().poli(giro(0.9)).p);
    // la cera: colature larghe, morbide
    const r = dado(1191);
    for (let i = 0; i < 16; i++) { const [a, b] = [(r() - 0.5) * 300, (r() - 0.5) * 460]; tratto(q, g.Q([[a, b - 60], [a + 8, b], [a - 4, b + 70]]), (10 + r() * 20) * s, r() < 0.5 ? "rgba(246,236,206,.5)" : "rgba(178,160,122,.28)"); }
    tratto(q, g.Q([[-150, -130], [-104, -222], [0, -250], [80, -238]]), 12 * s, "rgba(255,250,230,.8)");
  } });
  const u = clamp(fatto) * GRAFFI.length;
  GRAFFI.forEach((G, i) => {
    const k = clamp(u - i);
    if (k <= 0) return;
    const Q = curva(g.Q(G), 6);
    const P = Q.slice(0, Math.max(2, Math.ceil(Q.length * k)));
    // il solco: scuro da una parte, chiaro dall'altra
    tratto(c, P.map((p): P => [p[0] + 3 * s, p[1] + 3 * s]), 8 * s, "rgba(255,250,226,.9)", [0.6, 0.3]);
    tratto(c, P, 8 * s, "#7a6647", [0.7, 0.3]);
  });
  if (punta > 0.5) {
    const i = Math.min(GRAFFI.length - 1, Math.floor(u));
    const G = GRAFFI[i];
    const k = u >= GRAFFI.length ? 1 : u - i;
    const [px, py] = g.q(lerp(G[0][0], G[2][0], k), lerp(G[0][1], G[2][1], k));
    stilo(pn, { x: px, y: py, angolo: 0.75 + 0.05 * Math.sin(u * 5), scala: s * 1.7 });
  }
}
export const inserto: Inserto<DatiScagliaCera> = { id: "scaglia_cera", disegna: scagliaCera };
