// Rocco, Zara, Zolla e gli altri visti a piombo, piccoli e fermi (ep10 s14, s18; le pedine di ep06 s11).
// (x, y) è il centro della schiena; con `gira` 0 guardano a destra. Alla scala 1 Rocco è lungo circa 330.
// I colori sono quelli dei pupazzi: se cambiano là, cambiano anche qui.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, curva, dado, lerp, mix } from "../motore/numeri";
import { type Foglio, foglio } from "../luoghi/soglia/comune/girata";

export type ChiAlto = "rocco" | "zara" | "zolla" | "cecca" | "biscia" | "gente";
export interface DatiDallalto {
  chi: ChiAlto;
  x: number;
  y: number;
  gira?: number;
  scala?: number;
  /** solo per "gente": chi è, un numero a testa */
  seme?: number;
}
type Fila = readonly (readonly number[])[];
interface Corpo {
  corpo: Fila;
  zampe: Fila;
  coda?: Fila;
}
const forma = (g: Foglio, q: Corpo): Forma => {
  const F = new Forma().arto(g.B(q.corpo));
  for (const z of q.zampe) F.gusci(g.B([z, [z[0] * 0.92, z[1] * 0.5, z[2]]]));
  if (q.coda) F.arto(g.B(q.coda));
  return F;
};
const CORPI: Record<ChiAlto, Corpo> = {
  rocco: { corpo: [[-112, 0, 50], [-50, 0, 72], [20, 0, 68], [76, 0, 52], [112, 0, 41], [152, 0, 32], [176, 0, 27]], zampe: [[-88, 62, 24], [-88, -62, 24], [62, 58, 22], [62, -58, 22]], coda: [[-150, 0, 9], [-184, 8, 5]] },
  zara: { corpo: [[-62, 0, 25], [-28, 0, 31], [14, 0, 28], [44, 0, 23], [72, 0, 31], [92, 0, 22]], zampe: [[-56, 27, 12], [-56, -27, 12], [30, 27, 12], [30, -27, 12]] },
  zolla: { corpo: [[-124, 0, 62], [-56, 0, 88], [20, 0, 82], [80, 0, 62], [118, 0, 52], [146, 0, 38]], zampe: [[-98, 72, 28], [-98, -72, 28], [66, 68, 26], [66, -68, 26]], coda: [[-180, 0, 8], [-222, -10, 4]] },
  cecca: { corpo: [[-24, 0, 13], [0, 0, 21], [22, 0, 17], [38, 0, 14]], zampe: [] },
  biscia: { corpo: [[-120, -8, 3], [-92, 14, 6], [-58, 20, 9], [-26, -4, 10], [8, -20, 11], [42, -2, 10], [70, 8, 9], [92, 2, 11], [106, 0, 8]], zampe: [] },
  gente: { corpo: [[-64, 0, 34], [-20, 0, 42], [30, 0, 36], [64, 0, 25], [92, 0, 20]], zampe: [[-50, 36, 13], [-50, -36, 13], [36, 34, 12], [36, -34, 12]], coda: [[-96, 0, 7], [-126, 6, 4]] },
};
const occhi = (c: CanvasRenderingContext2D, g: Foglio, x: number, y: number, r: number, ink: string) => {
  for (const d of [-1, 1]) {
    c.fillStyle = ink;
    c.fill(new Forma().poli(g.tondo(x, d * y, r, r * 0.8, 12)).p);
  }
};

/** La figura intera. `ombra`: di quanto cade, nel mondo. */
export function daSopra(pn: Penna, { chi, x, y, gira = 0, scala: s = 1, seme = 1 }: DatiDallalto, ombra: P): void {
  const { c } = pn;
  const g = foglio(x, y, s, gira);
  const w = pn.w * 0.85;
  const L: P = [6 * s, -7 * s];
  const F = forma(g, CORPI[chi]);
  const orecchio = (a: Fila, base: string, ink: string) => {
    for (const d of [-1, 1]) pezzo(pn, new Forma().poli(curva(g.Q(a.map(([u, v]) => [u, v * d])), 4, true)), { base, ink, w, luce: L });
  };
  const O = new Forma().arto(g.B(CORPI[chi].corpo));
  for (const z of CORPI[chi].zampe) O.gusci(g.B([z, [z[0], z[1] * 0.5, z[2]]]));
  c.save();
  c.translate(ombra[0], ombra[1]);
  c.fillStyle = "rgba(62,52,66,.42)";
  c.fill(O.p, "nonzero");
  c.restore();
  const schiena = (k: CanvasRenderingContext2D, da: number, a: number, col: string, l: number) => tratto(k, g.Q([[da, 0], [(da + a) / 2, 2], [a, 0]]), l * s, col, [0.3, 0.3]);

  if (chi === "rocco") {
    pezzo(pn, F, { base: "#8a8378", ink: "#35291f", w, luce: L, ombra: "rgb(184,164,172)", deco: (k) => {
      schiena(k, -140, 60, "rgba(176,168,154,.75)", 52);
      // le pieghe della pelle, da un fianco all'altro
      for (const [u, l] of [[-76, 60], [14, 58], [58, 44], [98, 34]]) tratto(k, g.Q([[u - 9, -l], [u + 5, 0], [u - 9, l]]), 4 * s, "rgba(70,58,50,.6)", [0.1, 0.1]);
      tratto(k, g.Q([[166, -12], [184, 0], [166, 12]]), 3 * s, "rgba(70,58,50,.7)");
    } });
    orecchio([[92, 34], [84, 56], [100, 68], [118, 58], [112, 36]], "#a29a8d", "#35291f");
    occhi(c, g, 146, 25, 5, "#2a201a");
    // il corno: da sopra è corto, viene verso chi guarda
    pezzo(pn, new Forma().poli(curva(g.Q([[160, -15], [186, -11], [214, 0], [186, 11], [160, 15], [154, 0]]), 4, true)), { base: "#d3c19f", ink: "#35291f", w, luce: L });
    return;
  }
  if (chi === "zolla") {
    // la proboscide esce da sotto la testa e piega appena
    pezzo(pn, new Forma().arto(g.B([[160, 0, 25], [206, 6, 19], [244, 22, 14], [262, 44, 11]])), { base: "#7c7873", ink: "#26221f", w, luce: L, deco: (k) => { for (let i = 0; i < 6; i++) tratto(k, g.Q([[178 + i * 13, -24 + i * 4], [184 + i * 13, 4 + i * 4], [174 + i * 13, 30 + i * 4]]), 3 * s, "rgba(50,44,42,.5)"); } });
    for (const d of [-1, 1]) pezzo(pn, new Forma().arto(g.B([[140, d * 32, 8], [176, d * 40, 6], [204, d * 32, 2.5]])), { base: "#cfc8ba", ink: "#26221f", w, luce: L });
    pezzo(pn, F, { base: "#7c7873", ink: "#26221f", w, luce: L, deco: (k) => {
      schiena(k, -160, 70, "rgba(164,159,150,.6)", 64);
      const r = dado(77);
      for (let i = 0; i < 24; i++) { const [u, v] = [-150 + r() * 200, (r() - 0.5) * 140]; tratto(k, g.Q([[u, v - 9], [u + 5, v], [u, v + 9]]), 3 * s, "rgba(60,54,50,.45)"); }
    } });
    orecchio([[104, 40], [78, 74], [44, 112], [30, 136], [62, 142], [102, 112], [124, 70], [122, 44]], "#8b867e", "#26221f");
    occhi(c, g, 150, 32, 4.5, "#1d1917");
    return;
  }
  if (chi === "zara") {
    pezzo(pn, new Forma().arto(g.B([[-80, 0, 9], [-116, -14, 8], [-146, -4, 8], [-168, 20, 7]])), { base: "#d08a3e", ink: "#33231a", w, luce: [3 * s, -4 * s], deco: (k) => { for (const [a, b, da, db] of [[-104, -10, 3, 12], [-128, -12, -2, 12], [-152, 2, -8, 9]]) tratto(k, g.Q([[a - da, b - db], [a + da, b + db]]), 8 * s, "#241f1a", [0.8, 0.8]); } });
    pezzo(pn, F, { base: "#d08a3e", ink: "#33231a", w, luce: L, deco: (k) => {
      for (const u of [-62, -40, -18, 6, 28]) for (const d of [-1, 1]) tratto(k, g.Q([[u, d * 34], [u + 7, d * 18], [u + 3, d * 5]]), 8 * s, "#241f1a", [0.7, 0]);
      for (const d of [-1, 0, 1]) tratto(k, g.Q([[58, d * 9], [70, d * 8], [80, d * 5]]), 5 * s, "#241f1a");
      for (const [u, v] of [[-56, 30], [-56, -30], [30, 30], [30, -30]]) { k.fillStyle = "#efe3cd"; k.fill(new Forma().poli(g.tondo(u + 7, v * 1.15, 8, 7, 12)).p); }
      k.fillStyle = "#efe3cd";
      k.fill(new Forma().poli(g.tondo(104, 0, 13, 13, 16)).p);
    } });
    orecchio([[54, 16], [47, 30], [62, 36], [74, 26]], "#241f1a", "#33231a");
    c.fillStyle = "#b0605a";
    c.fill(new Forma().poli(g.tondo(112, 0, 4, 5, 10)).p);
    return;
  }
  if (chi === "cecca") {
    pezzo(pn, new Forma().poli(curva(g.Q([[-20, -9], [-62, -10], [-104, -5], [-110, 0], [-104, 5], [-62, 10], [-20, 9]]), 3, true)), { base: "#1c2430", ink: "#0d1219", w, luce: L, deco: (k) => tratto(k, g.Q([[-24, -2], [-64, -3], [-100, 0]]), 7 * s, "#3f6d7a") });
    pezzo(pn, F, { base: "#1c2430", ink: "#0d1219", w, luce: L });
    for (const d of [-1, 1]) pezzo(pn, new Forma().poli(curva(g.Q([[20, d * 9], [8, d * 25], [-26, d * 22], [-50, d * 9], [-24, d * 6]]), 4, true)), { base: "#1c2430", ink: "#0d1219", w: w * 0.7, luce: L, deco: (k) => { tratto(k, g.Q([[16, d * 14], [2, d * 18], [-14, d * 15]]), 11 * s, "#f0ece1", [0.4, 0.2]); tratto(k, g.Q([[-16, d * 18], [-40, d * 11]]), 4 * s, "#3f6d7a"); } });
    pezzo(pn, new Forma().poli(g.Q([[48, -6], [70, 0], [48, 6]])), { base: "#343b47", ink: "#0d1219", w: w * 0.7, luce: [2, -2] });
    return;
  }
  if (chi === "biscia") {
    pezzo(pn, F, { base: "#7d8661", ink: "#23271a", w, luce: [3 * s, -4 * s], deco: (k) => {
      const C = curva(CORPI.biscia.corpo.map((p): P => [p[0], p[1]]), 4);
      for (let i = 2; i < C.length - 5; i += 2) tratto(k, g.Q([[C[i][0], C[i][1] - 7], [C[i][0] + 2, C[i][1] + 7]]), 4 * s, "#4b5239", [0.6, 0.6]);
      tratto(k, g.Q([[80, -14], [82, 2], [80, 18]]), 7 * s, "#e6cf7a", [1, 1]);
    } });
    occhi(c, g, 101, 6, 2, "#23271a");
    return;
  }
  // la gente del mercato: quattro zampe qualunque, ognuno del suo colore
  const r = dado(seme * 37 + 5);
  const base = mix(["#8b6a4c", "#6f6660", "#a88a62", "#5f4a3b", "#b8a78e"][Math.floor(r() * 5)], "#8a7a6a", r() * 0.4);
  pezzo(pn, F, { base, ink: "#2f241d", w, luce: L, deco: (k) => {
    schiena(k, -84, 50, mix(base, r() < 0.5 ? "#3a2d25" : "#efe0c4", 0.35), lerp(14, 34, r()));
    k.fillStyle = mix(base, "#e8dcc6", 0.4);
    k.fill(new Forma().poli(g.tondo(104, 0, 12, 13, 14)).p);
  } });
  orecchio(seme % 2 ? [[60, 16], [48, 32], [60, 38], [72, 22]] : [[58, 14], [44, 24], [36, 40], [52, 38], [70, 22]], mix(base, "#3a2d25", 0.2), "#2f241d");
  if (seme % 3 === 0) for (const d of [-1, 1]) tratto(c, g.Q([[70, d * 10], [58, d * 26], [70, d * 40]]), 7 * s, "#cdbb98", [1, 0.1]);
}
export const inserto: Inserto<DatiDallalto> = { id: "dallalto", disegna: (pn: Penna, d: DatiDallalto) => daSopra(pn, d, [-pn.luce.lato * 14 * (d.scala ?? 1), 16 * (d.scala ?? 1)]) };
