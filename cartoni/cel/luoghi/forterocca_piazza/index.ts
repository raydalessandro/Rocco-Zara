// La piazza di Forterocca: il palo alto coi nodi di tutti, le porte coi loro cordoncini, e il
// pozzo grande, che nel muro ha una pietra più vecchia delle altre (ep05, ep08).

import type { Fotogramma, Luogo, NomeLuce, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { TAU, clamp, dado, lerp, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { nebbia } from "../../attrezzi/mondo/lago";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { tempoAria } from "../../attrezzi/mondo/vento";
import { palo } from "../vespro/comune/legni";
import { type Citta, citta, cittaViva } from "../forterocca/comune/citta";
import { fondoDeiMonti } from "../forterocca/comune/monti";
import { CALCE, type Casa, OCRA, blocco, casa, cordoncino, lastrico, portaDi } from "../forterocca/comune/pietra";
import { segni } from "../forterocca/comune/segni";

const W = 5400;
const H = 1800;
export const TERRA = 1310;
const BASE = 1150;
/** Il palo dei nodi: `cima` è dove si posa il falco. */
export const PALO = { x: 2560, y: 1262, cima: 330 } as const;
/** La pietra da cui parla la Leonessa: le zampe a `y`. */
export const PEDANA = { x: 2560, y: 1212, largo: 560 } as const;
/** I suoi due gradini: mezza larghezza di quello di sopra e di quello di sotto. */
const ALTO = PEDANA.largo / 2 + 20;
const BASSO = 380;
const CASE: readonly Casa[] = [
  { x: 300, y: BASE, w: 640, h: 640, seme: 2301, porta: true, nodi: true },
  { x: 960, y: BASE, w: 560, h: 760, seme: 2303, porta: true, nodi: true, tinta: CALCE },
  { x: 1570, y: BASE, w: 590, h: 600, seme: 2305, porta: true, nodi: true, tinta: OCRA },
  { x: 3560, y: BASE, w: 620, h: 690, seme: 2307, porta: true, nodi: true, tinta: CALCE },
  { x: 4260, y: BASE, w: 640, h: 590, seme: 2309, porta: true, nodi: true },
  { x: 4990, y: BASE, w: 700, h: 740, seme: 2311, porta: true, nodi: true, tinta: OCRA },
];
/** Una porta coi cordoncini alla maniglia, da vicino. */
export const PORTA = portaDi(CASE[1]);
/** Il pozzo grande, e la pietra coi cerchi (il centro della sua faccia). */
export const POZZO = { x: 4280, y: 1330, w: 640, h: 250 } as const;
export const INCISA = { x: 4160, y: 1206, a: 92 } as const;
const CITTA: Citta = {
  seme: 2321,
  fondo: 1200,
  gradoni: [
    { y: 560, da: 1700, a: 3700, vasca: 2900, mezza: 110, casa: 128 },
    { y: 750, da: 1300, a: 4100, vasca: 3010, mezza: 150, casa: 156 },
    { y: 965, da: 900, a: 4500, vasca: 2890, mezza: 200, casa: 186 },
  ],
  torri: [[2300, 0, 110, 330], [3560, 1, 120, 330]],
};
/** I cordoncini del palo: a giri, dal basso in alto. */
const NODI = (() => {
  const r = dado(2331);
  return Array.from({ length: 74 }, (_, i) => ({ v: 0.12 + 0.8 * (i / 74), dx: (r() - 0.5) * 34, l: 58 + r() * 56, seme: 2333 + i, fase: r() * TAU }));
})();

function pozzo(c: CanvasRenderingContext2D, l: NomeLuce): void {
  const t = tono(l);
  const r = dado(2341);
  const { x, y, w, h } = POZZO;
  c.fillStyle = "rgba(44,42,50,.4)";
  c.beginPath();
  c.ellipse(x, y + 8, w * 0.58, 46, 0, 0, TAU);
  c.fill();
  for (const d of [-1, 1]) palo(c, l, x + d * (w / 2 - 34), y - h - 420, y - h + 20, 34, r);
  c.fillStyle = t("#5b4636");
  c.fillRect(x - w / 2 - 10, y - h - 420, w + 20, 34);
  // la bocca, e i conci in giro
  c.fillStyle = t("#d8ccb0");
  c.beginPath();
  c.ellipse(x, y - h, w / 2, 52, 0, 0, TAU);
  c.fill();
  c.fillStyle = t("#2c2d33");
  c.beginPath();
  c.ellipse(x, y - h + 4, w / 2 - 60, 34, 0, 0, TAU);
  c.fill();
  const file = 3;
  for (let j = 0; j < file; j++) {
    const n = 7 + (j % 2);
    for (let i = 0; i < n; i++) {
      const u = (k: number) => Math.PI * (1 - clamp((i + k + (j % 2 ? -0.5 : 0)) / (n - (j % 2 ? 1 : 0))));
      const P = (k: number, v: number): [number, number] => [x + (Math.cos(u(k)) * w) / 2, y - h + 8 + v * (h - 8) + Math.sin(u(k)) * 46];
      if (Math.abs(P(1, 0)[0] - P(0, 0)[0]) < 8) continue;
      const [v0, v1] = [j / file, (j + 1) / file];
      const vecchia = j === 1 && P(0, 0)[0] < INCISA.x && P(1, 0)[0] > INCISA.x;
      blocco(c, l, [P(0.02, v0 + 0.01), P(0.98, v0 + 0.01), P(0.98, v1 - 0.01), P(0.02, v1 - 0.01)], r, vecchia ? { tinta: ["#8b8372", "#cbbf9f", "#f0e5c6"] } : {});
      if (vecchia) {
        const cx = (P(0, 0)[0] + P(1, 0)[0]) / 2;
        const cy = (P(0.5, v0)[1] + P(0.5, v1)[1]) / 2;
        segni(c, l, { x: cx, y: cy, a: 86, b: 40, schiaccia: 0.62, cerchi: [[-0.12, 0, 0, 1], [-0.12, 0, 0.36, 7], [0.62, 0.1, 0.17, 4], [-0.76, -0.2, 0, 1]] });
      }
    }
  }
  // la corda e il secchio
  c.strokeStyle = t("#c8a878");
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(x + 40, y - h - 388);
  c.lineTo(x + 40, y - h - 150);
  c.stroke();
  c.fillStyle = t("#7a5c43");
  c.fillRect(x + 2, y - h - 152, 78, 82);
  c.fillStyle = t("#4d4644");
  for (const q of [-140, -92]) c.fillRect(x, y - h + q, 82, 9);
}

export const luogo: Luogo = {
  id: "forterocca_piazza",
  misura: { w: W, h: H, cx: 2700, cy: 900, z0: 0.66, zMin: 0.61 },
  terra: (x) => {
    const d = Math.abs(x - PEDANA.x);
    return d < ALTO ? PEDANA.y : d < BASSO ? PEDANA.y + 44 : TERRA;
  },
  // il selciato, i due gradini della pedana, e giù dall'altra parte
  tratti: [-1e5, PEDANA.x - BASSO, PEDANA.x - ALTO, PEDANA.x + ALTO, PEDANA.x + BASSO].map((da, i, T) => ({ da, a: T[i + 1] ?? 1e5 })),
  strati: [
    ...fondoDeiMonti({ w: W, h: H, or: 600, alti: 480, seme: 7, nubi: 2 }),
    {
      id: "gradoni",
      p: 0.56,
      dipingi(l) {
        const k = tela(W, H);
        citta(contesto(k), l, CITTA);
        return k;
      },
      vivo(pn, f) {
        cittaViva(pn, f, CITTA);
        nebbia(pn, f, { da: -200, a: W + 200, y: 1080, h: 180, seme: 2351, forza: 0.7 });
      },
    },
    {
      id: "piazza",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const r = dado(2353);
        for (const q of CASE) casa(c, l, q);
        lastrico(c, l, { da: 0, a: W, alto: () => BASE - 4, fondo: H, seme: 2355, prima: 18, ultima: 92, solco: (x, y) => 0.5 * Math.exp(-(((x - 2560) / 900) ** 2) - ((y - 1420) / 160) ** 2) });
        // l'ombra delle case sul selciato
        const g = c.createLinearGradient(0, BASE - 4, 0, BASE + 90);
        g.addColorStop(0, "rgba(48,46,58,.45)");
        g.addColorStop(1, "rgba(48,46,58,0)");
        c.fillStyle = g;
        c.fillRect(0, BASE - 4, 1880, 100);
        c.fillRect(3240, BASE - 4, W, 100);
        // la pedana e il palo
        for (const [y, w, h] of [[PEDANA.y + 62, 760, 40], [PEDANA.y + 22, PEDANA.largo + 40, 44]]) for (let i = 0; i < 5; i++) blocco(c, l, [[PEDANA.x - w / 2 + (i * w) / 5, y - h], [PEDANA.x - w / 2 + ((i + 1) * w) / 5, y - h], [PEDANA.x - w / 2 + ((i + 1) * w) / 5, y], [PEDANA.x - w / 2 + (i * w) / 5, y]], r, { tinta: CALCE });
        palo(c, l, PALO.x, PALO.cima, PEDANA.y - 20, 62, r);
        for (let i = 0; i < 60; i++) pennellata(c, PALO.x + (r() - 0.5) * 40, lerp(PALO.cima + 40, PEDANA.y - 40, r()), 90 + r() * 80, 5, Math.PI / 2, tono(l)(mix("#5c4838", "#c3a27a", r())), r, 0.4);
        pozzo(c, l);
        return k;
      },
      vivo(pn: Penna, f: Fotogramma) {
        const t = tempoAria(f);
        const v = f.meteo.vento;
        for (const q of NODI) cordoncino(pn.c, f.fondale, PALO.x + q.dx, lerp(PEDANA.y - 30, PALO.cima + 30, q.v), q.l, q.seme, q.dx * 0.35 + Math.sin(t * 1.6 + q.fase) * q.l * (0.04 + 0.26 * v) + q.l * 0.34 * v * f.meteo.verso);
      },
    },
  ],
  aria,
};
