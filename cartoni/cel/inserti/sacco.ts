// La sacca di iuta di ep06: tre, identiche, come quella che Fagotto tiene in alto (cast/fagotto, `sacca`). (x, y)
// è dove poggia; alla scala 1 è larga 200 e alta 250. `aperto` 0 legata … 1 la bocca è larga e si vede dentro.
// `lampo` è quello della scaglia. `dallalto`: la stessa, vista a piombo, per `orlo_piombo` (lì (x, y) è il centro).
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { TAU, clamp, curva, dado, lerp, liscio } from "../motore/numeri";
import { ombretta } from "../luoghi/soglia/comune/figurina";
import { foglio } from "../luoghi/soglia/comune/girata";
import { OMBRA } from "../luoghi/orlo_piombo";
import { castagna } from "./castagne";
import { fogliaSecca, soloScaglia } from "./scaglia";

export interface DatiSacco {
  x: number;
  y: number;
  scala?: number;
  gira?: number;
  aperto?: number;
  dentro?: "castagne" | "scaglia" | "foglie";
  lampo?: number;
  dallalto?: boolean;
  /** false: niente ombra a terra (in aria, in bocca, sulla slitta) */
  ombra?: boolean;
}
const J = { base: "#b89b6c", dentro: "#5b452d", piega: "rgba(92,68,38,.6)", spago: "#6d4a2a", ink: "#33190f" };

/** Quello che sta dentro, dentro il contorno già ritagliato. */
function roba(pn: Penna, d: DatiSacco, x: number, y: number, s: number, a: number, b: number, giu: number): void {
  const r = dado(811);
  const n = d.dentro === "castagne" ? 17 : 11;
  for (let i = 0; i < n; i++) {
    const [an, q] = [r() * TAU, Math.sqrt(r())];
    const [px, py] = [x + Math.cos(an) * a * 0.8 * q, y + giu + Math.sin(an) * b * 0.8 * q];
    if (d.dentro === "castagne") castagna(pn, px, py, s * 0.95, r() * TAU, r());
    else fogliaSecca(pn, px, py, s * 0.62, r() * TAU, 820 + i);
  }
  if (d.dentro === "scaglia") soloScaglia(pn, x, y + giu, s * 0.48, -0.2, d.lampo);
}
export function sacco(pn: Penna, d: DatiSacco): void {
  const { x, y, scala: s = 1, gira = 0, aperto = 0, dentro = "castagne" } = d;
  const { c } = pn;
  const k = liscio(clamp(aperto));
  const g = foglio(x, y, s, gira);
  const luce: [number, number] = [14 * s, -14 * s];
  if (d.dallalto) {
    const R = 88;
    const tondo = (q: number, mossa: number) => curva(Array.from({ length: 16 }, (_, i) => { const an = (i / 16) * TAU; const rr = R * q * (1 + mossa * Math.sin(i * 2.6) + mossa * 0.5 * Math.sin(i * 5.1)); return g.q(Math.cos(an) * rr, Math.sin(an) * rr); }), 4, true);
    if (d.ombra !== false) {
      c.save();
      c.translate(OMBRA[0] * 0.6 * s, OMBRA[1] * 0.6 * s);
      c.fillStyle = "rgba(62,52,66,.42)";
      c.fill(new Forma().poli(tondo(1, 0.04)).p);
      c.restore();
    }
    pezzo(pn, new Forma().poli(tondo(1, 0.04)), { base: J.base, ink: J.ink, luce, deco: (q) => { for (let i = 0; i < 14; i++) { const an = (i / 14) * TAU + 0.1 * Math.sin(i * 3); tratto(q, g.Q([[Math.cos(an) * 20, Math.sin(an) * 20], [Math.cos(an + 0.06) * 50, Math.sin(an + 0.06) * 50], [Math.cos(an) * 80, Math.sin(an) * 80]]), 4 * s, J.piega, [0.8, 0]); } } });
    if (k < 0.12) {
      // chiusa: lo spago e il ciuffo che guarda in su
      pezzo(pn, new Forma().poli(tondo(0.36, 0.16)), { base: "#c6ab7c", ink: J.ink, luce: [5 * s, -5 * s] });
      const G = g.tondo(0, 0, 19, 19);
      tratto(c, [...G, G[0]], 7 * s, J.spago, [1, 1]);
      return;
    }
    const bocca = new Forma().poli(tondo(lerp(0.3, 0.76, k), 0.03));
    pezzo(pn, bocca, { base: J.dentro, ink: J.ink, forza: 0 });
    c.save();
    c.clip(bocca.p);
    roba(pn, { ...d, dentro }, x, y, s, 72 * k * s, 72 * k * s, 0);
    c.restore();
    return;
  }
  if (d.ombra !== false) ombretta(c, x - pn.luce.lato * 14 * s, y + 2 * s, 128 * s, 20 * s, 0.55);
  // il corpo, che si siede largo quando è aperto
  const F = new Forma().gusci(g.B([[-56 - 6 * k, -52, 50], [58 + 6 * k, -50, 52], [0, -104 + 8 * k, 60]]));
  const pieghe = (q: CanvasRenderingContext2D) => {
    for (const [a, b, a1, b1] of [[-78, -72, -36, -132], [78, -68, 36, -136], [-16, -52, -8, -140], [30, -34, 22, -96], [-52, -26, -44, -70]]) tratto(q, g.Q([[a, b], [(a + a1) / 2 - 5, (b + b1) / 2], [a1, b1 + 14 * k]]), 5.5 * s, J.piega, [0.1, 0]);
  };
  if (k < 0.12) {
    F.gusci(g.B([[0, -128, 40], [0, -176, 18]])).gusci(g.B([[0, -176, 15], [-24, -216, 15], [24, -219, 15]]));
    pezzo(pn, F, { base: J.base, ink: J.ink, luce, deco: (q) => {
      pieghe(q);
      tratto(q, g.Q([[-32, -174], [0, -166], [32, -177]]), 14 * s, J.spago, [0.8, 0.8]);
      for (const u of [-14, 0, 14]) tratto(q, g.Q([[u * 0.7, -186], [u * 1.3, -214]]), 4 * s, J.piega);
    } });
    return;
  }
  // aperta: il collo si allarga in una bocca, col dentro scuro e quello che c'è
  const [a, b, h] = [lerp(34, 78, k), lerp(10, 25, k), lerp(-172, -162, k)];
  F.poli(g.Q([[-86, -92], [-a, h], [a, h], [86, -92]]));
  F.poli(g.tondo(0, h, a, b));
  pezzo(pn, F, { base: J.base, ink: J.ink, luce, deco: pieghe });
  const bocca = new Forma().poli(g.tondo(0, h, a * 0.88, b * 0.8));
  pezzo(pn, bocca, { base: J.dentro, ink: J.ink, w: pn.w * 0.7, forza: 0 });
  const [mx, my] = g.q(0, h);
  // la roba fa il colmo: si taglia solo il bordo vicino
  c.save();
  c.clip(new Forma().poli([...g.Q([[-a * 0.88, h], [-a * 0.88, h - 60], [a * 0.88, h - 60], [a * 0.88, h]]), ...g.tondo(0, h, a * 0.88, b * 0.8, 40).slice(0, 20)]).p);
  roba(pn, { ...d, dentro }, mx, my, s * 0.9, a * 0.84 * s, b * s, 2 * s);
  c.restore();
  // l'orlo rivoltato, davanti
  const orlo = g.tondo(0, h, a * 0.97, b * 0.92, 40).slice(0, 21);
  tratto(c, orlo, 13 * s + pn.w * 2, J.ink, [0.9, 0.9]);
  tratto(c, orlo, 13 * s, "#cbb083", [0.9, 0.9]);
}
export const inserto: Inserto<DatiSacco> = { id: "sacco", disegna: sacco };
