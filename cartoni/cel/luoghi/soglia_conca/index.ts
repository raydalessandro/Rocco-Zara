// La conca in cima, con la pietra segnata: un catino d'erba, il bordo di roccia a
// sinistra sotto cui una tigre sta all'asciutto e un rinoceronte no.

import type { Luogo, NomeLuce } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { type P, TAU, clamp, curva, dado, mix, rgba } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { ciuffi } from "../../attrezzi/mondo/ciuffi";
import { dipingiCielo, dipingiNuvole } from "../../attrezzi/mondo/cieli";
import { dipingiLontano, lontanoVivo } from "../soglia/comune/lontano";
import { type Masso, alPiede, stendiErba, masso } from "../../attrezzi/mondo/natura";
import { type Verdi, colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { erbaTranne } from "../../attrezzi/mondo/suolo";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { ariaCon, cieloVivo, gocciola } from "../../attrezzi/mondo/tempesta";

const W = 3200;
const H = 1700;
const OR = 900;
const TERRA = 1190;
/** il fondo della conca è piatto; ai lati l'orlo risale e chiude la vista */
const orlo = (x: number) => 1000 - 175 * Math.pow(clamp(Math.abs(x - 1700) / 1500), 1.6) + Math.sin(x * 0.006) * 9;
const alto = (x: number) => TERRA - 66 - 60 * Math.pow(clamp(Math.abs(x - 1600) / 1600), 2.2) + Math.sin(x * 0.005) * 6;

/** La pietra: piatta, mezzo affondata. Le figure stanno appena dietro il suo bordo. */
export const PIETRA = { x: 1660, y: 1262, a: 330, b: 52, spessore: 20 } as const;
/** Il bordo di roccia: chi si ripara sta attorno a x, sotto il tetto (che è alto fino a `tetto`). */
export const RIPARO = { x: 985, y: TERRA, tetto: 580 } as const;
/** Dove non piove: dal tetto a terra, aperto verso destra. */
export const ASCIUTTO: readonly P[] = [[742, 590], [900, 574], [1290, 568], [1330, 640], [1336, 1262], [736, 1262]];
/** L'orlo del tetto, da cui gocciola. */
const ORLO: readonly P[] = [[1176, 582], [1203, 583], [1229, 581], [1248, 580], [1266, 577], [1279, 571]];

export const VERDI: Verdi = { ombra: "#5f8248", sole: "#a9a84c", fondo: "#476a3a", secco: "#c9bd66", punta: "#ecec9c" };
const VERDI_ORLO: Verdi = { ombra: "#6a8a50", sole: "#b4ae56", fondo: "#5a7c44", secco: "#cfc070", punta: "#ecec9c" };
const sullaPietra = (x: number, y: number) => ((x - PIETRA.x) / (PIETRA.a + 26)) ** 2 + ((y - PIETRA.y - 14) / (PIETRA.b + 26)) ** 2 < 1;
/** Dove l'erba non cresce. */
const nuda = (x: number, y: number) => sullaPietra(x, y) || (x > 420 && x < 1230 && y < 1236);
const prato = prateria(W, VERDI, {
  da: 0, a: W, alto, fondo: 1660, fitto: 13, h: [26, 84], seme: 97,
  fiori: { quanti: 0.04, colori: ["#fffaf0", "#a9a4e6"] },
  libero: nuda,
  coperto: (x, y) => x > 736 && x < 1330 && y < 1262,
});
const VISTA = { w: W, h: H, or: OR, riva: 1560 };

/** La pietra segnata: conche tonde, regolari, una accanto all'altra. Piene d'acqua dopo la pioggia. */
function pietra(c: CanvasRenderingContext2D, luce: NomeLuce): void {
  const { x, y, a, b, spessore } = PIETRA;
  const t = tono(luce);
  const T = TAVOLOZZE[luce];
  const r = dado(131);
  const bagnata = luce === "albaLavata" || luce === "notteTempesta";
  const giro = (dy: number, k = 1) => {
    const q = dado(17);
    const P = Array.from({ length: 22 }, (_, i) => {
      const u = (i / 22) * TAU;
      const s = k * (0.9 + 0.13 * q() + 0.05 * Math.sin(u * 3 + 1));
      return [x + Math.cos(u) * a * s, y + dy + Math.sin(u) * b * s];
    });
    const f = new Path2D();
    curva(P, 5, true).forEach((p, i) => (i ? f.lineTo(p[0], p[1]) : f.moveTo(p[0], p[1])));
    f.closePath();
    return f;
  };
  c.fillStyle = "rgba(40,54,34,.45)";
  c.fill(giro(spessore + 12, 1.05));
  const sasso = (col: string) => t(bagnata ? mix(col, "#59606a", 0.4) : col);
  // il fianco
  c.save();
  for (let d = spessore; d >= 0; d -= 3) {
    c.fillStyle = sasso(mix("#8a8272", "#5b5a5a", d / spessore));
    c.fill(giro(d));
  }
  const sopra = giro(0);
  c.fillStyle = sasso("#bdb299");
  c.fill(sopra);
  c.clip(sopra);
  for (let i = 0; i < 900; i++) {
    const px = x + (r() * 2 - 1) * a;
    const py = y + (r() * 2 - 1) * b;
    const s = clamp(0.5 + ((px - x) / a) * 0.35 * T.lato - ((py - y) / b) * 0.25 + (r() - 0.5) * 0.5);
    pennellata(c, px, py, 26 + r() * 44, 6 + r() * 5, (r() - 0.5) * 0.35, sasso(mix("#9b917d", "#ddd2b4", s)), r, 0.5);
  }
  // le conche, in fila lungo una linea che gira appena
  const conche: number[][] = [];
  for (const [n, u0, dy, passo] of [[5, -0.52, -20, 0.155], [8, -0.62, 6, 0.15], [4, 0.02, 27, 0.15]])
    for (let i = 0; i < n; i++) conche.push([x + (u0 + i * passo) * a, y + dy + Math.sin(i * 0.55 + n) * 4, 12.5]);
  for (const [px, py, R] of conche) {
    c.fillStyle = sasso("#857b69");
    c.beginPath();
    c.ellipse(px, py, R, R * 0.4, 0, 0, TAU);
    c.fill();
    c.fillStyle = bagnata ? t(mix("#4f86ad", "#8fc0dc", clamp((px - x) / a + 0.5))) : sasso("#a0957f");
    c.beginPath();
    c.ellipse(px, py + R * 0.1, R * 0.86, R * 0.28, 0, 0, TAU);
    c.fill();
    c.strokeStyle = sasso("#dcd0b2");
    c.lineWidth = 1.8;
    c.beginPath();
    c.ellipse(px, py + 0.8, R, R * 0.42, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    c.stroke();
    if (bagnata) {
      c.fillStyle = rgba("#ffffff", luce === "albaLavata" ? 0.8 : 0.3);
      c.beginPath();
      c.ellipse(px + R * 0.22 * T.lato, py - R * 0.02, R * 0.2, R * 0.075, 0, 0, TAU);
      c.fill();
    }
  }
  if (bagnata) for (let i = 0; i < 40; i++) pennellata(c, x + (r() * 2 - 1) * a * 0.9, y + (r() * 2 - 1) * b * 0.8, 30 + r() * 40, 2.5, 0, T.riflesso, r, 0.3);
  c.restore();
}

/** Il riparo: in fondo la parete in ombra, davanti il masso grande che si sporge a tettoia. */
const FONDO: Masso = { x: 880, y: TERRA + 4, w: 290, h: 650, seme: 55, sagoma: [[-1, 0], [-1, 0.6], [-0.9, 0.98], [0.4, 1], [1.08, 0.99], [0.96, 0.84], [0.82, 0.66], [0.72, 0.4], [0.78, 0.16], [0.96, 0]] };
const MASSO: Masso = {
  x: 700, y: TERRA + 22, w: 520, h: 780, seme: 58, muschio: 0.8,
  sagoma: [[-1, 0], [-1.02, 0.26], [-0.92, 0.55], [-0.7, 0.72], [-0.5, 0.9], [-0.1, 0.99], [0.3, 1], [0.62, 0.95], [0.9, 0.93], [1.08, 0.88], [1.13, 0.835], [1.04, 0.806], [0.8, 0.808], [0.5, 0.816], [0.24, 0.8], [0.1, 0.72], [0.05, 0.5], [-0.01, 0.26], [0.03, 0]],
};
/** Il riparo intero: la parete in ombra, e davanti il masso che si sporge. */
export function riparo(c: CanvasRenderingContext2D, l: NomeLuce, bagnato = 0): void {
  const fondo = contesto(tela(700, 740));
  fondo.translate(-560, -500);
  masso(fondo, l, { ...FONDO, muschio: 0 });
  fondo.globalCompositeOperation = "source-atop";
  const g = fondo.createLinearGradient(0, 560, 0, 1200);
  g.addColorStop(0, "rgba(30,32,48,.76)");
  g.addColorStop(1, "rgba(34,36,52,.46)");
  fondo.fillStyle = g;
  fondo.fillRect(560, 500, 700, 740);
  c.drawImage(fondo.canvas, 560, 500);
  masso(c, l, { ...MASSO, bagnato });
}
const PIEDI: Masso[] = [
  { x: 330, y: TERRA + 34, w: 150, h: 130, seme: 62 },
  { x: 520, y: TERRA + 52, w: 78, h: 52, seme: 63 },
  { x: 2660, y: TERRA - 30, w: 170, h: 130, seme: 66 },
  { x: 2860, y: TERRA + 6, w: 90, h: 64, seme: 69 },
];

export const luogo: Luogo = {
  id: "soglia_conca",
  misura: { w: W, h: H, cx: 1600, cy: 860, z0: 0.66, zMin: 0.645 },
  terra: () => TERRA,
  suolo: erbaTranne(nuda),
  strati: [
    { id: "cielo", p: 0.12, dipingi: (l) => dipingiCielo(l, { w: W, h: H, or: OR }) },
    { id: "nuvole", p: 0.2, deriva: 3.2, dipingi: (l, n) => dipingiNuvole(l, n + 5, { w: W, h: H, or: OR }), vivo: (pn, f) => cieloVivo(pn, f, { w: W, or: OR }) },
    { id: "lontano", p: 0.36, dipingi: (l) => dipingiLontano(l, VISTA), vivo: lontanoVivo(VISTA) },
    {
      id: "orlo",
      p: 0.8,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const colore = colorePrato(l, W, VERDI_ORLO);
        stendiErba(c, { w: W, h: H, alto: orlo, colore, seme: 101 });
        for (const m of [{ x: 2300, y: orlo(2300) + 26, w: 100, h: 70, seme: 73 }, { x: 1180, y: orlo(1180) + 22, w: 70, h: 44, seme: 74 }]) {
          masso(c, l, m);
          alPiede(c, m, colore, 24);
        }
        return k;
      },
    },
    {
      id: "prato",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const bagnato = l === "notteTempesta" ? 0.8 : l === "albaLavata" ? 0.6 : 0;
        const colore = colorePrato(l, W, VERDI);
        stendiErba(c, { w: W, h: H, alto, colore, seme: 107 });
        // sotto la tettoia è buio e la terra è nuda
        const r = dado(119);
        for (let i = 0; i < 520; i++) {
          const x = 960 + (r() + r() - 1) * 340;
          const y = TERRA + 6 + (r() + r() - 1) * 34;
          pennellata(c, x, y, 40 + r() * 50, 8 + r() * 6, (r() - 0.5) * 0.2, tono(l)(mix("#6d5c48", bagnato > 0.7 ? "#4a4540" : "#8f7c5e", r())), r, 0.5);
        }
        riparo(c, l, bagnato);
        for (const m of PIEDI) {
          masso(c, l, { ...m, bagnato });
          alPiede(c, m, colore, 40);
        }
        alPiede(c, { ...MASSO, x: 440, w: 260, y: TERRA + 22 }, colore, 44);
        pietra(c, l);
        alPiede(c, { x: PIETRA.x, y: PIETRA.y + PIETRA.spessore + PIETRA.b - 4, w: PIETRA.a * 0.6, h: 10, seme: 77 }, colore, 42);
        for (const d of [-1, 1]) alPiede(c, { x: PIETRA.x + d * PIETRA.a * 0.82, y: PIETRA.y + 30, w: PIETRA.a * 0.24, h: 10, seme: 78 + d }, colore, 40);
        return k;
      },
      vivo: prato.dietro,
    },
  ],
  vivo(pn, f) {
    prato.davanti(pn, f);
    gocciola(pn, f, ORLO, TERRA + 10);
  },
  aria: ariaCon(ASCIUTTO),
  primoPiano: ciuffi(["#48693a", "#7f8c42", "#dccf7c"], 12),
};
