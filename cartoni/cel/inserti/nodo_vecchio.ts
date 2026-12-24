// Il nodo della Leonessa: vecchio, piccolo, lucido d'anni (ep08 s22, s24). `sciolto` 0 stretto … 1 largo, coi
// capi lunghi. `corda` 0…1: la corda di Toraki arriva da sinistra, gli gira attorno due volte, davanti e
// dietro, si chiude di traverso sopra i suoi giri, e stringe.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, tratto } from "../motore/inchiostro";
import { type P, clamp, curva, lerp, liscio } from "../motore/numeri";
import { ombretta } from "../luoghi/soglia/comune/figurina";
import { intreccio } from "../luoghi/soglia/comune/intreccio";
import { type Fibra, treccia } from "./corda";

export interface DatiNodoVecchio {
  x: number;
  y: number;
  s?: number;
  sciolto?: number;
  corda?: number;
}
/** Ogni quanto si posa un punto della corda. */
const FILO = 13;
/** Canapa scurita dalle zampe di tutti. */
const VECCHIA: Fibra = { fibra: "#8a5f34", scura: "#5a3b20", chiara: "#d9a765", ink: "#2b1b10" };

function nodoVecchio(pn: Penna, { x, y, s = 1, sciolto = 0, corda = 0 }: DatiNodoVecchio): void {
  const { c } = pn;
  const largo = liscio(clamp(sciolto));
  const k = lerp(17, 34, largo) * s;
  const r = 15 * s;
  ombretta(c, x - pn.luce.lato * 10 * s, y + 34 * s, lerp(120, 190, largo) * s, lerp(40, 60, largo) * s, 0.55);
  // la corda è una sola: arriva, gira due volte (davanti sale, dietro torna giù) e si chiude di traverso sui giri
  const u = clamp(corda / 0.8);
  const stretta = liscio(clamp((corda - 0.76) / 0.24));
  const Rc = 15 * s;
  const su = lerp(102, 66, stretta) * s;
  const pancia = lerp(46, 15, stretta) * s;
  const passo = lerp(74, 40, stretta) * s;
  const giro = (a: number): P => [x + (a / (2 * Math.PI) - 1) * passo + Math.sin(a) * pancia, y + Math.cos(a) * su + 2 * s];
  const mezzo = (n: number): P[] => Array.from({ length: 17 }, (_, i) => giro(Math.PI * (n + i / 16)));
  /** un pezzo di corda, fin dove è arrivata: parte a `da` e finisce a `a` (0…1 di tutto il lavoro) */
  const fino = (P: P[], da: number, a: number): P[] => {
    const q = clamp((u - da) / (a - da));
    return q <= 0 ? [] : P.slice(0, Math.max(3, Math.ceil(P.length * q)));
  };
  const posa = (P: readonly P[]) => {
    if (P.length < 3) return;
    // a passo uguale, così i fili della corda sono tutti larghi uguale
    const Q: P[] = [P[0]];
    let resto = 0;
    for (let i = 1; i < P.length; i++) {
      const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      for (resto += L; resto >= FILO * s; resto -= FILO * s) {
        const k = 1 - (resto - FILO * s) / L;
        Q.push([lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]);
      }
    }
    if (Q.length > 2) treccia(pn, Q, Rc);
  };
  // l'ombra dei giri sulla lastra
  if (u > 0.2) {
    const O = new Forma();
    for (const P of [0, 1, 2, 3].map((n) => fino(mezzo(n), 0.2 + n * 0.15, 0.35 + n * 0.15))) if (P.length) O.catena(P.map((q): [number, number, number] => [q[0], q[1], Rc]));
    c.save();
    c.translate(-pn.luce.lato * 9 * s, 12 * s);
    c.fillStyle = "rgba(60,42,36,.34)";
    c.fill(O.p, "nonzero");
    c.restore();
  }
  // sotto il nodo vecchio: le due metà che tornano giù
  posa(fino(mezzo(1), 0.35, 0.5));
  posa(fino(mezzo(3), 0.65, 0.8));
  for (const P of intreccio({ x, y, k, capi: lerp(46, 150, largo) * s, passo: r * 0.95, schiaccia: 0.8 })) {
    treccia(pn, P, r, 1, VECCHIA);
    // lucido d'anni: un filo di luce che corre in cima alla corda, uguale sotto ogni luce
    if (P.length > 5) tratto(c, P.slice(1, -1).map((p): P => [p[0] + pn.luce.lato * 3 * s, p[1] - r * 0.48]), 4.4 * s, "rgba(255,232,186,.62)", [0, 0]);
  }
  // sopra: la corda che arriva e sale nel primo giro, poi il secondo
  const inizio = giro(0);
  const arriva = curva([[x - 1500 * s, y + 250 * s], [x - 760 * s, y + 130 * s], [x - 300 * s, y + 104 * s], [inizio[0] - 90 * s, inizio[1] + 9 * s], inizio], 16);
  posa([...fino(arriva, 0, 0.2), ...fino(mezzo(0), 0.2, 0.35).slice(1)]);
  posa(fino(mezzo(2), 0.5, 0.65));
  // il capo esce da sotto, passa di traverso sopra i due giri, e resta fuori corto
  const fine = giro(4 * Math.PI);
  const fuori = fine[0] + pancia + 26 * s;
  posa(fino(curva([fine, [fuori - 8 * s, y + su * 0.78], [fuori, y + su * 0.36], [x + passo * 0.55, y + su * 0.02], [x - passo * 0.6, y - su * 0.3], [x - passo * 1.3 - 14 * s, y - su * 0.62], [x - passo * 1.5 - 44 * s, y - su * 0.9]], 8), 0.8, 1));
}
export const inserto: Inserto<DatiNodoVecchio> = { id: "nodo_vecchio", disegna: nodoVecchio };
