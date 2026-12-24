// Una cesta di vimini sola, di quelle dei banchi: la muove la regia (cade, scivola, galleggia; ep05 s09-s14).
// (x, y) è il centro del fondo, e lì attorno gira. L'ombra la mette chi la posa.
import type { Fotogramma, Inserto, NomeLuce, Penna } from "../motore/contratti";
import { cesta, rotolo } from "../luoghi/forterocca/comune/banchi";
import { figurina } from "../luoghi/soglia/comune/figurina";
import { tono } from "../luoghi/soglia/comune/tavolozza";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, TAU, clamp, dado, lerp, mix } from "../motore/numeri";

export interface DatiCestino {
  x: number;
  y: number;
  /** quanto è larga (quelle dei banchi: 150-220) */
  w?: number;
  gira?: number;
  piena?: "pesce" | "corde" | "castagne" | "niente";
  seme?: number;
}
const TINTE = { pesce: ["#b9c8d2", "#8fa3b2", "#dfe8ec"], corde: ["#cda56c", "#a88657", "#e0c592"], castagne: ["#5f3320", "#83462a", "#a9653a"] } as const;

/** Una cesta vuota, tonda davvero: girando mostra la bocca o il fondo. (x, y) è il centro del fondo. */
function vuota(pn: Penna, l: NomeLuce, { x, y, w = 190, gira = 0, seme = 1 }: DatiCestino): void {
  const { c } = pn;
  const t = tono(l);
  const r = dado(seme);
  // quanto l'asse viene verso chi guarda: dritta si vede un po' della bocca, capovolta un po' del fondo, coricata molto dell'una o dell'altro
  const verso = clamp(0.3 * Math.cos(gira) + (seme % 3 === 1 ? -0.62 : 0.62) * Math.sin(gira) ** 2, -0.8, 0.8);
  const h = w * 0.62 * Math.sqrt(1 - verso * verso);
  const [A, B] = [w / 2, w * 0.38];
  const k = Math.abs(verso);
  const giro = (y0: number, R: number, n = 32): P[] => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * R, y0 + Math.sin((i / n) * TAU) * R * k]);
  const [cima, fondo] = [giro(-h, A), giro(0, B)];
  /** un giro di vimini a mezza altezza `v`, dalla parte che si vede */
  const lato = verso >= 0 ? 1 : -1;
  const punto = (v: number, a: number): P => {
    const R = lerp(B, A, v) + w * 0.03 * Math.sin(v * Math.PI);
    return [Math.cos(a) * R, -h * v + lato * Math.sin(a) * R * k];
  };
  c.save();
  c.translate(x, y);
  c.rotate(gira);
  const Q = { ...pn, w: pn.w * 0.8 };
  pezzo(Q, new Forma().gusci([...cima, ...fondo].map((p) => [p[0], p[1], 1])), {
    base: "#8a6238", ink: "#3d2817", luce: [w * 0.03, -w * 0.03], deco: (d) => {
      const [file, n] = [7, 13];
      for (let j = 0; j < file; j++) for (let i = 0; i < n; i++) {
        const v = (j + 0.5) / file;
        const a = ((i + (j % 2) / 2) / n) * Math.PI;
        const p = (q: number) => punto(v, a + q * (Math.PI / n));
        tratto(d, [p(-0.42), p(0), p(0.42)], (h / file) * 0.78, t(mix("#a37543", "#e2bb78", clamp(0.35 + 0.4 * Math.sin(a) + (r() - 0.5) * 0.5))), [0.5, 0.5]);
      }
    },
  });
  if (verso >= 0) {
    // la bocca: il vimini di dentro, in ombra, più chiaro sulla parete di fronte
    pezzo(Q, new Forma().poli(cima), { base: "#4d3622", ink: "#3d2817", luce: [0, 0], deco: (d) => {
      for (let j = 1; j < 5; j++) tratto(d, Array.from({ length: 13 }, (_, i): P => {
        const a = Math.PI * (1 + i / 12);
        const R = A * (1 - j * 0.075);
        return [Math.cos(a) * R, -h + Math.sin(a) * R * k + j * w * 0.06 * Math.sqrt(1 - k * k) * 0.8];
      }), w * 0.03, t(mix("#9a7143", "#5d4229", j / 5)), [0.3, 0.3]);
    } });
    tratto(c, [...cima, cima[0], cima[1]], w * 0.05, t("#c79b5d"), [1, 1]);
  } else {
    // il fondo: i vimini a raggi, e i giri attorno
    pezzo(Q, new Forma().poli(fondo), { base: "#a37543", ink: "#3d2817", luce: [w * 0.02, -w * 0.02], deco: (d) => {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI + 0.2;
        tratto(d, [[Math.cos(a) * B, Math.sin(a) * B * k], [-Math.cos(a) * B, -Math.sin(a) * B * k]], w * 0.022, t("#6b4a2b"), [1, 1]);
      }
      for (const q of [0.35, 0.6, 0.85]) {
        const P = giro(0, B * q);
        tratto(d, [...P, P[0]], w * 0.028, t("#d3a765"), [1, 1]);
      }
    } });
  }
  c.restore();
}
function cestino(pn: Penna, d: DatiCestino, f: Fotogramma): void {
  const { x, y, w = 190, gira = 0, piena = "niente", seme = 1 } = d;
  if (piena === "niente") return vuota(pn, f.fondale, d);
  const { c } = pn;
  figurina(c, f.fondale, {
    id: `cestino ${piena} ${seme}`, w: 380, h: 330, px: 190, py: 300,
    dipingi(k, l) {
      if (piena === "corde") rotolo(k, l, 190, 132, 280, seme + 5);
      cesta(k, l, 190, 300, 300, seme, TINTE[piena]);
    },
  }, x, y, w / 300, gira);
}
export const inserto: Inserto<DatiCestino> = { id: "cestino", disegna: cestino };
