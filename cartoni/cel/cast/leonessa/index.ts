// cartoni/cel/cast/leonessa/index.ts — la Leonessa civica (Turrita).
//
// Comanda la scheda (saga/bible/comprimari/la-leonessa-civica.md, «Morfologia di reference»): asciutta,
// larga di spalle, senza criniera, il collo dritto e il mento parallelo a terra; gomiti e garretti
// scuri; IL SEGNO: la cicatrice netta che le taglia il sopracciglio destro, e i polpastrelli davanti
// scuriti dalla calce. Il cordone fitto di nodi le sta al collo. Seduta è di guardia, mai molle.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { tratto } from "../../motore/inchiostro";
import { type P, curva, mix } from "../../motore/numeri";
import { inVista } from "../../attrezzi/corpo/attacchi";
import type { Tubo, Vista } from "../../attrezzi/corpo/pelle";
import { type MantoFelino, felino } from "./corpo";
import { type PosaFelino, SCALE } from "./posa";

export type PosaLeonessa = PosaFelino;
const INK = "#3a281b";
/** Il cordone: gira attorno al collo e pende sul petto, coi nodi. [u, a] sulla schiena. */
const GIRO: readonly P[] = [[0.9, -1.2], [0.86, -2.0], [0.77, -2.7], [0.66, -3.1], [0.76, -3.55], [0.86, -4.25], [0.9, -5.05]];

function cordone(pn: Penna, V: Vista, CORPO: Tubo, posa: PosaFelino, t: number): void {
  if ((posa.cordone ?? 1) < 0.5) return;
  const { c, w } = pn;
  const Q = curva(GIRO, 7);
  const onda = Math.sin(t * 1.7) * 0.01;
  const via = Q.map(([u, a]) => {
    const q = CORPO.pelle(u + onda * (0.9 - u) * 4, a, 1.05);
    // da dietro il corpo gli sta davanti
    return { p: V.pro(q), v: inVista(V, CORPO.C, q, 12) ? V.verso(CORPO.fuori(u, a)) : -1 };
  });
  const pezzi: number[][][] = [];
  let ora: number[][] = [];
  for (const { p, v } of via) {
    if (v > -0.1) ora.push(p);
    else {
      if (ora.length > 2) pezzi.push(ora);
      ora = [];
    }
  }
  if (ora.length > 2) pezzi.push(ora);
  const s = V.s;
  for (const p of pezzi) {
    tratto(c, p, 10 * s + w * 1.6, INK, [0.9, 0.9]);
    tratto(c, p, 10 * s, "#cdb588", [0.9, 0.9]);
    // i trefoli della corda
    for (let i = 1; i < p.length - 1; i++) {
      const [a, b] = [p[i - 1], p[i + 1]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [x, y] = [((b[0] - a[0]) / l) * 4.5 * s, ((b[1] - a[1]) / l) * 4.5 * s];
      tratto(c, [[p[i][0] - x - y, p[i][1] - y + x], [p[i][0] + x + y, p[i][1] + y - x]], w * 0.7, "rgba(92,66,38,.75)", [0.4, 0.4]);
    }
  }
  // i nodi, uno per parola data: due giri stretti attorno alla corda, mai due uguali
  via.forEach(({ p, v }, i) => {
    if (![2, 5, 8, 10, 13, 15, 18, 20, 22, 25, 27, 30, 32, 35, 38].includes(i) || v < 0 || i + 1 >= via.length) return;
    const [a, b] = [via[i - 1].p, via[i + 1].p];
    const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const lungo = (6.5 + ((i * 7) % 4)) * s;
    const alto = (8.5 + ((i * 5) % 3)) * s;
    c.save();
    c.translate(p[0], p[1]);
    c.rotate(an);
    if (i % 5 === 0) tratto(c, [[lungo * 0.3, 0], [lungo * 0.8, alto * 1.3], [lungo * 0.2, alto * 2.3]], w * 2.6, INK, [0.9, 0.6]), tratto(c, [[lungo * 0.3, 0], [lungo * 0.8, alto * 1.3], [lungo * 0.2, alto * 2.2]], w * 1.5, "#cdb588", [0.9, 0.6]);
    c.beginPath();
    c.ellipse(0, 0, lungo + w * 0.8, alto + w * 0.8, 0, 0, 7);
    c.fillStyle = INK;
    c.fill();
    c.beginPath();
    c.ellipse(0, 0, lungo, alto, 0, 0, 7);
    c.fillStyle = ["#cdb588", "#b9a06f", "#dcc9a2"][i % 3];
    c.fill();
    for (const q of [-0.35, 0.35]) tratto(c, [[(q - 0.25) * lungo, -alto * 0.86], [q * lungo, 0], [(q + 0.25) * lungo, alto * 0.86]], w * 0.8, INK, [0.3, 0.3]);
    c.restore();
  });
}

const LEI: MantoFelino = {
  pelo: "#c2a068",
  chiaro: "#e6d3ab",
  scuro: "#8a6a42",
  ink: INK,
  striscia: mix("#c2a068", "#8a6a42", 0.45),
  naso: "#8f5f50",
  iride: "#b98a3a",
  iride2: "#5a3a16",
  pup: 0.42,
  calma: 0.17,
  spalle: 1.24,
  testa: 0.63,
  fiocco: true,
  codaPunta: "#6d4f32",
  schiena: [],
  zampe: [[], [], [], []],
  coda: [],
  righe: [],
  calce: "#6a5a4a",
  addosso: cordone,
  segni(c, H, w, vede) {
    // i sopraccigli: dritti; quello destro è tagliato di netto
    for (const d of [-1, 1]) {
      if (vede([d * 0.5, 0, 0.8]) < 0.1) continue;
      tratto(c, [[d * 21, -38, 80], [d * 40, -45, 71], [d * 62, -37, 54]].map((p) => H.pro(p)), w * 2.6, "#7d5c38", [0.6, 0.1]);
    }
    if (vede([-0.5, -0.2, 0.8]) > 0.08) {
      const Q = [[-33, -64, 68], [-42, -46, 72], [-46, -34, 69]].map((p) => H.pro(p));
      tratto(c, Q.slice(0, 3), w * 3.4, "#f0dcc0", [0.2, 0.7]);
      tratto(c, Q.slice(0, 3).map((q) => [q[0] + w * 1.3, q[1]]), w * 0.8, "rgba(120,72,52,.7)", [0.2, 0.4]);
    }
  },
};

export const pupazzo: Pupazzo<PosaLeonessa> = { id: "leonessa", scala: SCALE.leonessa, disegna: (pn: Penna, posto: Posto, posa: PosaLeonessa) => felino(pn, posto, { collo: 0.35, ...posa }, LEI) };
