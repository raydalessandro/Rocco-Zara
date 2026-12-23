// cartoni/cel/inserti/cesta.ts — la cesta di giunchi delle staffette, vuota, dove l'ha lasciata la piena (ep04 p.16).
// È quella che portano le linci (cast/lince/carico.ts), senza nessuno dentro e un poco schiacciata.
//
// (x, y) è dove poggia, al centro del fondo; larga circa 140 a scala 1. `gira` (radianti) la mette storta.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, TAU, lerp, mix } from "../motore/numeri";

export interface DatiCesta {
  x: number;
  y: number;
  gira?: number;
  scala?: number;
}
const CO = { giunco: "#a98c52", ombra: "#77602f", ink: "#33261a", dentro: "#4c3a22" };

function cesta(pn: Penna, { x, y, gira = 0, scala: s = 1 }: DatiCesta): void {
  const { c } = pn;
  const w = pn.w;
  c.save();
  c.translate(x, y);
  c.rotate(gira);
  const giro = (alto: number, r: number, da = 0, a = TAU): P[] => Array.from({ length: 25 }, (_, i) => {
    const q = lerp(da, a, i / 24);
    return [Math.sin(q) * r * s, (-alto + Math.cos(q) * r * 0.3) * s];
  });
  const corda = (Q: readonly P[], sp: number, col: string) => {
    tratto(c, Q, sp * s + w * 1.8, CO.ink, [1, 1]);
    tratto(c, Q, sp * s, col, [1, 1]);
  };
  // il manico, caduto da una parte
  corda([[-66, -64], [-84, -104], [-58, -142], [-4, -150], [44, -124], [66, -66]].map(([a, b]) => [a * s, b * s] as P), 8, CO.giunco);
  pezzo(pn, new Forma().poli(giro(62, 70)), { base: CO.dentro, ink: CO.ink, forza: 0 });
  pezzo(pn, new Forma().poli([...giro(62, 70, -Math.PI / 2, Math.PI / 2), ...giro(4, 50, Math.PI / 2, -Math.PI / 2)]), {
    base: CO.giunco, ink: CO.ink, luce: [8 * s, -6 * s], ombra: "rgb(176,156,152)", deco: (c) => {
      for (let j = 0; j < 6; j++) {
        const r = lerp(69, 52, j / 6);
        for (let i = 0; i < 11; i++) {
          const [a, b] = [i, i + 1].map((q) => ((q + (j % 2) * 0.5) / 11 - 0.52) * Math.PI);
          tratto(c, [a + 0.03, (a + b) / 2, b - 0.03].map((q, n): P => [Math.sin(q) * r * s, (-55 + j * 10 + Math.cos(q) * r * 0.3 - (n === 1 ? 2.5 : 0)) * s]), 2.4 * s, CO.ombra, [0.3, 0.3]);
        }
      }
    },
  });
  corda(giro(62, 71, -Math.PI / 2, Math.PI / 2), 8, mix(CO.giunco, "#ead9a8", 0.25));
  // due steli rotti che pendono
  for (const [a, l] of [[-40, 34], [22, 46]]) tratto(c, [[a * s, -50 * s], [(a - 8) * s, (-50 + l * 0.6) * s], [(a - 4) * s, (-50 + l) * s]], 3 * s, CO.ombra, [1, 0.2]);
  c.restore();
}

export const inserto: Inserto<DatiCesta> = { id: "cesta", disegna: cesta };
