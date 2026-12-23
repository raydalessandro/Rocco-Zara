// Il Cordone aperto sulla pietra, visto dall'alto, e il nodo che non stringe (ep10 s19). `fatto` 0 la corda è
// dritta … 1 il nodo c'è, ma resta largo. (x, y) è il nodo; i capi escono ai lati coi nodi vecchi.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma } from "../motore/inchiostro";
import { clamp } from "../motore/numeri";
import { intreccio } from "../luoghi/soglia/comune/intreccio";
import { nodo, treccia } from "./corda";

export interface DatiNodoPiatto {
  x: number;
  y: number;
  fatto?: number;
  scala?: number;
}
function nodoPiatto(pn: Penna, { x, y, fatto = 1, scala = 1 }: DatiNodoPiatto): void {
  const { c } = pn;
  const r = 21;
  c.save();
  c.translate(x, y);
  c.scale(scala, scala);
  const Q = { ...pn, w: pn.w / scala };
  const pezzi = intreccio({ x: 0, y: 0, k: 62, capi: 760, fatto: clamp(fatto), passo: r * 0.95 });
  // l'ombra corta: è posato
  c.save();
  c.translate(-pn.luce.lato * 8, 12);
  c.fillStyle = "rgba(60,50,62,.36)";
  const O = new Forma();
  for (const P of pezzi) O.catena(P.map((p) => [p[0], p[1], r]));
  c.fill(O.p, "nonzero");
  c.restore();
  for (const P of pezzi) treccia(Q, P, r);
  // i nodi già fatti, sui due capi
  const tutti = pezzi.flat();
  for (const [n, u] of [[2, -760], [4, -520], [5, 500], [7, 745]]) {
    const p = tutti.reduce((a, b) => (Math.abs(b[0] - u) < Math.abs(a[0] - u) ? b : a));
    if (Math.abs(p[0] - u) < 60) nodo(Q, p[0], p[1], n, 0);
  }
  c.restore();
}
export const inserto: Inserto<DatiNodoPiatto> = { id: "nodo_piatto", disegna: nodoPiatto };
