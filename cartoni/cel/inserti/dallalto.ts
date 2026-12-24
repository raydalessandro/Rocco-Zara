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
  /** la testa a parte, col collo stretto: è quella che dice chi è */
  testa?: Fila;
  /** le zampe tonde sotto il corpo */
  zampe: Fila;
  /** le zampe vere, dalla spalla al piede: escono dal corpo e si vedono camminare */
  passi?: readonly Fila[];
  coda?: Fila;
}
/** Quattro zampe al passo, le diagonali insieme: `a` davanti, `d` dietro; [x, y della spalla, y del piede, grosse, passo]. */
const passi = (a: readonly number[], d: readonly number[]): Fila[] =>
  [[a, 1, 1], [a, -1, -1], [d, 1, -1], [d, -1, 1]].map(([q, lato, v]) => {
    const [x, y0, y1, r, m] = q as readonly number[];
    const [k, w] = [lato as number, v as number];
    return [[x, k * y0, r * 1.1], [x + w * m * 0.6, k * (y0 + y1) / 2, r], [x + w * m, k * y1, r]];
  });
const forma = (g: Foglio, q: Corpo): Forma => {
  const F = new Forma().arto(g.B(q.corpo));
  for (const z of q.zampe) F.gusci(g.B([z, [z[0] * 0.92, z[1] * 0.5, z[2]]]));
  if (q.coda) F.arto(g.B(q.coda));
  return F;
};
const CORPI: Record<ChiAlto, Corpo> = {
  rocco: { corpo: [[-122, 0, 42], [-74, 0, 63], [-14, 0, 61], [38, 0, 57], [74, 0, 42]], testa: [[88, 0, 44], [114, 0, 52], [146, 0, 43], [174, 0, 39], [188, 0, 37]], zampe: [], passi: passi([48, 40, 80, 21, 20], [-92, 42, 78, 22, 18]), coda: [[-150, 0, 9], [-184, 8, 5]] },
  zara: { corpo: [[-64, 0, 23], [-30, 0, 29], [12, 0, 27], [42, 0, 22]], testa: [[60, 0, 30], [78, 0, 36], [98, 0, 26], [106, 0, 20]], zampe: [], passi: passi([28, 18, 38, 11, 13], [-50, 18, 38, 11, 12]) },
  zolla: { corpo: [[-124, 0, 62], [-56, 0, 88], [20, 0, 82], [80, 0, 62], [118, 0, 52], [146, 0, 38]], zampe: [[-98, 72, 28], [-98, -72, 28], [66, 68, 26], [66, -68, 26]], coda: [[-180, 0, 8], [-222, -10, 4]] },
  cecca: { corpo: [[-24, 0, 13], [0, 0, 21], [22, 0, 17], [38, 0, 14]], zampe: [] },
  biscia: { corpo: [[-120, -8, 3], [-92, 14, 6], [-58, 20, 9], [-26, -4, 10], [8, -20, 11], [42, -2, 10], [70, 8, 9], [92, 2, 11], [106, 0, 8]], zampe: [] },
  gente: { corpo: [[-70, 0, 24], [-36, 0, 32], [4, 0, 27], [34, 0, 24], [60, 0, 14], [82, 0, 12]], testa: [[88, 0, 17], [102, 0, 19], [122, 0, 12], [138, 0, 9]], zampe: [], passi: passi([26, 18, 42, 6.5, 24], [-54, 20, 42, 7, 22]), coda: [[-94, 0, 9], [-112, 3, 5]] },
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
  const { testa, passi: gambe = [] } = CORPI[chi];
  const O = new Forma().arto(g.B(CORPI[chi].corpo));
  if (testa) O.arto(g.B(testa));
  for (const z of gambe) O.arto(g.B(z));
  for (const z of CORPI[chi].zampe) O.gusci(g.B([z, [z[0], z[1] * 0.5, z[2]]]));
  c.save();
  c.translate(ombra[0], ombra[1]);
  c.fillStyle = "rgba(62,52,66,.42)";
  c.fill(O.p, "nonzero");
  c.restore();
  const zampe = (base: string, ink: string, piede: (k: CanvasRenderingContext2D, x: number, y: number, r: number) => void) => {
    for (const z of gambe) pezzo(pn, new Forma().arto(g.B(z)), { base, ink, w, luce: L, deco: (k) => piede(k, z[2][0], z[2][1], z[2][2]) });
  };
  const capo = (base: string, ink: string, deco: (k: CanvasRenderingContext2D) => void) => testa && pezzo(pn, new Forma().arto(g.B(testa)), { base, ink, w, luce: L, deco });
  const macchia = (k: CanvasRenderingContext2D, u: number, v: number, a: number, b: number, col: string) => {
    k.fillStyle = col;
    k.fill(new Forma().poli(g.tondo(u, v, a, b, 16)).p);
  };
  const schiena = (k: CanvasRenderingContext2D, da: number, a: number, col: string, l: number) => tratto(k, g.Q([[da, 0], [(da + a) / 2, 2], [a, 0]]), l * s, col, [0.3, 0.3]);

  if (chi === "rocco") {
    const [pelle, ink, piega] = ["#8a8378", "#35291f", "rgba(70,58,50,.6)"];
    zampe(pelle, ink, (k, u, v, r) => { for (const d of [-1, 0, 1]) macchia(k, u + r * (d ? 0.72 : 0.94), v + d * r * 0.62, 7, 7, "#d3c19f"); });
    pezzo(pn, F, { base: pelle, ink, w, luce: L, ombra: "rgb(184,164,172)", deco: (k) => {
      schiena(k, -150, 50, "rgba(176,168,154,.6)", 44);
      // due pieghe sole, alla spalla e alla groppa: di più fanno un guscio
      for (const d of [-1, 1]) {
        tratto(k, g.Q([[22, d * 66], [34, d * 44], [30, d * 22]]), 4 * s, piega, [0.1, 1]);
        tratto(k, g.Q([[-62, d * 68], [-76, d * 46], [-72, d * 24]]), 4 * s, piega, [0.1, 1]);
      }
    } });
    capo(pelle, ink, (k) => {
      schiena(k, 84, 150, "rgba(176,168,154,.6)", 40);
      for (const d of [-1, 1]) macchia(k, 212, d * 20, 5, 6, "rgba(70,58,50,.7)");
    });
    // gli orecchi grandi, aperti ai lati
    orecchio([[112, 34], [108, 62], [88, 98], [66, 96], [62, 68], [82, 36]], pelle, ink);
    for (const d of [-1, 1]) {
      const dentro = curva(g.Q([[102, d * 44], [97, d * 64], [84, d * 86], [74, d * 84], [74, d * 66], [86, d * 46]]), 4, true);
      c.fillStyle = "#b08a80";
      c.fill(new Forma().poli(dentro).p);
      // gli occhi, larghi, coperti a metà dalla palpebra
      pezzo(pn, new Forma().poli(g.tondo(140, d * 40, 13, 9, 16)), { base: "#5a3d28", ink, w: w * 0.8, luce: [0, 0] });
      tratto(c, g.Q([[126, d * 36], [140, d * 33], [154, d * 34]]), 7 * s, pelle, [0.4, 0.4]);
    }
    // il corno grande, verso avanti, e il bozzo dietro
    pezzo(pn, new Forma().poli(curva(g.Q([[160, -19], [186, -17], [216, -9], [240, 0], [216, 9], [186, 17], [160, 19], [151, 0]]), 4, true)), { base: "#e0cda6", ink, w, luce: L, deco: (k) => { for (const u of [170, 185]) tratto(k, g.Q([[u, -17], [u + 7, 0], [u, 17]]), 3 * s, "rgba(120,92,62,.5)", [0.3, 0.3]); } });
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
    zampe("#d08a3e", "#33231a", (k, u, v, r) => macchia(k, u + r * 0.4, v, r * 1.1, r * 1.1, "#efe3cd"));
    pezzo(pn, new Forma().arto(g.B([[-80, 0, 9], [-116, -14, 8], [-146, -4, 8], [-168, 20, 7]])), { base: "#d08a3e", ink: "#33231a", w, luce: [3 * s, -4 * s], deco: (k) => { for (const [a, b, da, db] of [[-104, -10, 3, 12], [-128, -12, -2, 12], [-152, 2, -8, 9]]) tratto(k, g.Q([[a - da, b - db], [a + da, b + db]]), 8 * s, "#241f1a", [0.8, 0.8]); } });
    pezzo(pn, F, { base: "#d08a3e", ink: "#33231a", w, luce: L, deco: (k) => {
      for (const u of [-62, -40, -18, 6, 28]) for (const d of [-1, 1]) tratto(k, g.Q([[u, d * 34], [u + 7, d * 18], [u + 3, d * 5]]), 8 * s, "#241f1a", [0.7, 0]);
    } });
    capo("#d08a3e", "#33231a", (k) => {
      macchia(k, 116, 0, 15, 17, "#efe3cd");
      for (const d of [-1, 0, 1]) tratto(k, g.Q([[56, d * 9], [70, d * 8], [82, d * 5]]), 5 * s, "#241f1a");
      for (const d of [-1, 1]) for (const u of [64, 78]) tratto(k, g.Q([[u, d * 38], [u + 5, d * 28], [u + 8, d * 22]]), 6 * s, "#241f1a", [1, 0]);
    });
    orecchio([[62, 20], [50, 34], [58, 48], [74, 46], [82, 30]], "#d08a3e", "#33231a");
    for (const d of [-1, 1]) {
      c.fillStyle = "#efdcc2";
      c.fill(new Forma().poli(g.tondo(66, d * 38, 9, 7, 12)).p);
      c.fillStyle = "#241f1a";
      c.fill(new Forma().poli(g.tondo(100, d * 20, 6, 4, 12)).p);
    }
    c.fillStyle = "#b0605a";
    c.fill(new Forma().poli(g.tondo(125, 0, 4, 6, 10)).p);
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
  const ink = "#2f241d";
  const chiara = mix(base, "#efe4cf", 0.6);
  zampe(mix(base, "#3a2d25", 0.18), ink, (k, u, v, z) => macchia(k, u + 2, v, z * 1.3, z * 1.3, "#3a2d25"));
  pezzo(pn, F, { base, ink, w, luce: L, deco: (k) => {
    // la coda chiara, e sulla schiena la riga scura o le macchie
    macchia(k, -100, 0, 18, 16, chiara);
    if (r() < 0.5) schiena(k, -76, 50, mix(base, "#3a2d25", 0.35), 9);
    else for (let i = 0; i < 12; i++) macchia(k, -72 + i * 9, (i % 2 ? 1 : -1) * (7 + r() * 11), 4, 3, chiara);
  } });
  capo(base, ink, (k) => {
    macchia(k, 138, 0, 10, 10, chiara);
    macchia(k, 148, 0, 4, 5, ink);
  });
  // gli orecchi lunghi, a foglia, di lato
  orecchio(seme % 2 ? [[92, 12], [82, 26], [72, 50], [84, 48], [100, 28], [104, 14]] : [[90, 12], [74, 24], [62, 42], [78, 44], [98, 28], [104, 14]], base, ink);
  for (const d of [-1, 1]) {
    tratto(c, g.Q([[94, d * 20], [84, d * 36], [78, d * 44]]), 6 * s, "#b98f80", [0.3, 0]);
    macchia(c, 112, d * 14, 4.5, 3, "#1d1612");
  }
  if (seme % 3 === 0) for (const d of [-1, 1]) {
    tratto(c, g.Q([[104, d * 7], [96, d * 20], [106, d * 38]]), 6 * s, "#cdbb98", [1, 0.2]);
    tratto(c, g.Q([[98, d * 20], [88, d * 26]]), 4 * s, "#cdbb98", [1, 0.2]);
  }
}
export const inserto: Inserto<DatiDallalto> = { id: "dallalto", disegna: (pn: Penna, d: DatiDallalto) => daSopra(pn, d, [-pn.luce.lato * 14 * (d.scala ?? 1), 16 * (d.scala ?? 1)]) };
