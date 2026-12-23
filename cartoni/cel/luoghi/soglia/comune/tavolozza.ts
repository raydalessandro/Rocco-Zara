// I colori della Soglia in ogni luce. Il motore passa comunque la sua tinta sopra
// (motore/luci.ts): qui cambia quello che la tinta da sola non può fare, cioè la
// forma del cielo, dove sta il sole, quanto il prato è acceso o spento.

import type { NomeLuce } from "../../../motore/contratti";
import { clamp, lerp } from "../../../motore/numeri";
import type { Sfumatura } from "../../../motore/pittura";

export type TipoCielo = "cumuli" | "strisce" | "coperto" | "stracci";

export interface Tavolozza {
  /** da che parte sta il sole: 1 destra, −1 sinistra (come nella Luce) */
  lato: number;
  /** il cielo dall'alto all'orizzonte, dal lato in ombra e dal lato del sole */
  cielo: { ombra: Sfumatura; sole: Sfumatura };
  /** il disco del sole basso: quota sopra l'orizzonte, raggio, colore (null = non si vede) */
  sole: { quota: number; raggio: number; colore: string } | null;
  nuvole: { tipo: TipoCielo; ombra: string; fondo: string; mezza: string; luce: string };
  /** l'acqua dall'orizzonte a qui, e il colore dei suoi riflessi */
  acqua: Sfumatura;
  riflesso: string;
  /** l'aria tra noi e l'orizzonte */
  foschia: { colore: string; forza: number };
  /** la correzione sui colori di terra: quanto restano saturi, verso che colore vanno, quanto sono chiari */
  terra: { sat: number; verso: string; k: number; chiaro: number };
}

export const TAVOLOZZE: Record<NomeLuce, Tavolozza> = {
  albaFredda: {
    lato: -1,
    cielo: {
      ombra: [[0, "#6f8db4"], [0.4, "#95adc6"], [0.75, "#b9c8d4"], [1, "#d2d9da"]],
      sole: [[0, "#7f9cc0"], [0.4, "#b4c4d4"], [0.75, "#ecdcd0"], [1, "#ffe2c0"]],
    },
    sole: null,
    nuvole: { tipo: "strisce", ombra: "#a3b2c8", fondo: "#8c9db8", mezza: "#d3d6de", luce: "#ffeadb" },
    acqua: [[0, "#dfe1de"], [0.3, "#afc0cc"], [1, "#6c88a2"]],
    riflesso: "#fff0e0",
    foschia: { colore: "#dfe6ec", forza: 0.75 },
    terra: { sat: 0.62, verso: "#9fb0b8", k: 0.24, chiaro: 1 },
  },
  giorno: {
    lato: 1,
    cielo: {
      ombra: [[0, "#3f86c4"], [0.35, "#74acd6"], [0.7, "#b6d3dc"], [1, "#f4e3bd"]],
      sole: [[0, "#5f9ccb"], [0.35, "#a4c6d2"], [0.7, "#ecdcb4"], [1, "#ffdf9c"]],
    },
    sole: null,
    nuvole: { tipo: "cumuli", ombra: "#cfd6e2", fondo: "#a9b7cf", mezza: "#f3e3d0", luce: "#fffaf0" },
    acqua: [[0, "#c9dde0"], [0.25, "#8fbcd2"], [1, "#4c86ad"]],
    riflesso: "#fff4d6",
    foschia: { colore: "#fff0cd", forza: 0.5 },
    terra: { sat: 1, verso: "#ffffff", k: 0, chiaro: 1 },
  },
  tardoPomeriggio: {
    lato: 1,
    cielo: {
      ombra: [[0, "#4f8cc0"], [0.4, "#8db6d0"], [0.75, "#d9dcc4"], [1, "#fbe0a4"]],
      sole: [[0, "#7fa8c0"], [0.4, "#d3d0b4"], [0.75, "#fbd88e"], [1, "#ffcd74"]],
    },
    sole: { quota: 250, raggio: 58, colore: "#fff6d8" },
    nuvole: { tipo: "cumuli", ombra: "#cdbfc8", fondo: "#a9a4ba", mezza: "#f6dcb8", luce: "#fff3d2" },
    acqua: [[0, "#f3e2b4"], [0.3, "#a8bfc0"], [1, "#55849d"]],
    riflesso: "#ffe9ac",
    foschia: { colore: "#ffe6ac", forza: 0.62 },
    terra: { sat: 1, verso: "#e8b84e", k: 0.14, chiaro: 1.02 },
  },
  tramonto: {
    lato: 1,
    cielo: {
      ombra: [[0, "#6a82c0"], [0.4, "#a39cca"], [0.72, "#eab4b4"], [1, "#ffd6a0"]],
      sole: [[0, "#8a8ac4"], [0.4, "#dda6ba"], [0.72, "#ffc78c"], [1, "#fff0b4"]],
    },
    sole: { quota: 92, raggio: 66, colore: "#fffbe0" },
    nuvole: { tipo: "strisce", ombra: "#8f86b4", fondo: "#746fa2", mezza: "#f0a8a0", luce: "#ffe6b0" },
    acqua: [[0, "#ffe6b0"], [0.3, "#dcb2b4"], [1, "#6c76a8"]],
    riflesso: "#fff2c0",
    foschia: { colore: "#ffd9a0", forza: 0.66 },
    terra: { sat: 0.9, verso: "#c98a58", k: 0.2, chiaro: 0.94 },
  },
  notteTempesta: {
    lato: 1,
    cielo: {
      ombra: [[0, "#626a7e"], [0.4, "#757d90"], [0.75, "#8d96a4"], [1, "#a9b1b6"]],
      sole: [[0, "#4f5669"], [0.4, "#626a7c"], [0.75, "#7a8392"], [1, "#98a1a8"]],
    },
    sole: null,
    nuvole: { tipo: "coperto", ombra: "#737b8f", fondo: "#4c5366", mezza: "#8f98a8", luce: "#b4bcc6" },
    acqua: [[0, "#a4adb6"], [0.3, "#737f8d"], [1, "#4b5767"]],
    riflesso: "#c8d2de",
    foschia: { colore: "#97a1ac", forza: 0.6 },
    terra: { sat: 0.55, verso: "#66788a", k: 0.26, chiaro: 1.18 },
  },
  albaLavata: {
    lato: -1,
    cielo: {
      ombra: [[0, "#5a9fd4"], [0.4, "#8fc4e2"], [0.75, "#c8e0e4"], [1, "#eceedd"]],
      sole: [[0, "#74b2dc"], [0.4, "#b0d6e4"], [0.75, "#f6ead2"], [1, "#ffe0ac"]],
    },
    sole: { quota: 120, raggio: 54, colore: "#fffdf0" },
    nuvole: { tipo: "stracci", ombra: "#b3c0d6", fondo: "#93a3c0", mezza: "#f3e2d6", luce: "#fffaee" },
    acqua: [[0, "#f3ecd4"], [0.3, "#a6cfdc"], [1, "#4f92b8"]],
    riflesso: "#fffbe6",
    foschia: { colore: "#f6f1e2", forza: 0.6 },
    terra: { sat: 1.06, verso: "#9cc4a0", k: 0.1, chiaro: 1.05 },
  },
  notteLuna: {
    lato: 1,
    cielo: {
      ombra: [[0, "#4a5f94"], [0.4, "#6079ac"], [0.75, "#87a0c6"], [1, "#b4c6da"]],
      sole: [[0, "#546ba0"], [0.4, "#7189b8"], [0.75, "#9db4d2"], [1, "#c8d6e2"]],
    },
    sole: null,
    nuvole: { tipo: "strisce", ombra: "#7288b4", fondo: "#5f75a2", mezza: "#a2b4d2", luce: "#dfe7f2" },
    acqua: [[0, "#c2d0de"], [0.3, "#7f98be"], [1, "#455d8c"]],
    riflesso: "#eef3f8",
    foschia: { colore: "#b6c6dc", forza: 0.6 },
    terra: { sat: 0.5, verso: "#7688b4", k: 0.3, chiaro: 1.08 },
  },
};

/** Porta un colore di terra (scritto com'è di giorno) nella luce data. */
export function tono(luce: NomeLuce): (col: string) => string {
  const { sat, verso, k, chiaro } = TAVOLOZZE[luce].terra;
  if (sat === 1 && k === 0 && chiaro === 1) return (c) => c;
  const V = [1, 3, 5].map((i) => parseInt(verso.slice(i, i + 2), 16));
  const fatti = new Map<string, string>();
  return (c) => {
    let r = fatti.get(c);
    if (!r) {
      const q = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
      const g = q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11;
      r = "#" + q.map((v, i) => Math.round(clamp(lerp(g + (v - g) * sat, V[i], k) * chiaro, 0, 255)).toString(16).padStart(2, "0")).join("");
      if (fatti.size < 50000) fatti.set(c, r);
    }
    return r;
  };
}
