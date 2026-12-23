// Il nodo della Leonessa: vecchio, piccolo, lucido d'anni (ep08 s22, s24). `sciolto` 0 stretto … 1 largo, coi
// capi lunghi. `corda` 0…1: la corda di Toraki arriva da sinistra, gli gira attorno tre volte e stringe.
import type { Inserto, Penna } from "../motore/contratti";
import { tratto } from "../motore/inchiostro";
import { type P, clamp, curva, lerp, liscio } from "../motore/numeri";
import { ombretta } from "../luoghi/soglia/comune/figurina";
import { intreccio } from "../luoghi/soglia/comune/intreccio";
import { CO, type Fibra, treccia } from "./corda";

export interface DatiNodoVecchio {
  x: number;
  y: number;
  s?: number;
  sciolto?: number;
  corda?: number;
}
/** Canapa scurita dalle zampe di tutti. */
const VECCHIA: Fibra = { fibra: "#8a5f34", scura: "#5a3b20", chiara: "#d9a765", ink: "#2b1b10" };

function nodoVecchio(pn: Penna, { x, y, s = 1, sciolto = 0, corda = 0 }: DatiNodoVecchio): void {
  const { c } = pn;
  const largo = liscio(clamp(sciolto));
  const k = lerp(17, 34, largo) * s;
  const r = 15 * s;
  ombretta(c, x - pn.luce.lato * 10 * s, y + 34 * s, lerp(120, 190, largo) * s, lerp(40, 60, largo) * s, 0.55);
  const giri = 3;
  const q = clamp(corda) * (giri + 1); // il primo tratto è la corda che arriva
  const stretta = liscio(clamp((corda - 0.8) / 0.2));
  const Rc = 16 * s;
  const alto = lerp(86, 66, stretta) * s;
  const gx = (i: number) => x + (i - (giri - 1) / 2) * lerp(46, 31, stretta) * s;
  // dietro: la corda che arriva, e i mezzi giri che passano sotto
  if (q > 0) {
    const arriva = curva([[x - 1500 * s, y + 250 * s], [x - 760 * s, y + 120 * s], [x - 300 * s, y + 96 * s], [gx(0) - 26 * s, y + alto * 0.7]], 26);
    treccia(pn, arriva.slice(0, Math.max(3, Math.ceil(arriva.length * clamp(q)))), Rc);
  }
  for (const P of intreccio({ x, y, k, capi: lerp(46, 150, largo) * s, passo: r * 0.95, schiaccia: 0.8 })) {
    treccia(pn, P, r, 1, VECCHIA);
    // lucido d'anni: un filo di luce che corre in cima alla corda, uguale sotto ogni luce
    if (P.length > 5) tratto(c, P.slice(1, -1).map((p): P => [p[0] + pn.luce.lato * 3 * s, p[1] - r * 0.48]), 4.4 * s, "rgba(255,232,186,.62)", [0, 0]);
  }
  for (let i = 0; i < giri; i++) {
    const u = clamp(q - 1 - i);
    if (u <= 0) continue;
    const P = curva([[gx(i) - 24 * s, y + alto * 0.82], [gx(i) - 15 * s, y + alto * 0.2], [gx(i) + 2 * s, y - alto * 0.46], [gx(i) + 16 * s, y - alto * 0.88]], 6);
    treccia(pn, P.slice(0, Math.max(3, Math.ceil(P.length * u))), Rc);
  }
  // il capo che chiude, corto, dall'altra parte
  if (q >= giri + 1 - 0.3) treccia(pn, curva([[gx(giri - 1) + 14 * s, y - alto * 0.86], [gx(giri - 1) + 52 * s, y - alto * 0.72], [gx(giri - 1) + lerp(150, 104, stretta) * s, y - alto * 0.2]], 5), Rc, 1, CO);
}
export const inserto: Inserto<DatiNodoVecchio> = { id: "nodo_vecchio", disegna: nodoVecchio };
