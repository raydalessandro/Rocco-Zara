// Il cerchio consumato, dall'alto (ep10 s14, s16, s17, s19). `meteo.piena` da 0 a 1: la brina si
// ritira attorno alle zampe. Nient'altro si accende.

import type { Fotogramma, Luogo, NomeLuce, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { type P, TAU, clamp, curva, dado, liscio } from "../../motore/numeri";
import { aria } from "../../attrezzi/mondo/tempesta";
import { GRIGIA, crepa, gelata } from "../anguicorte/comune/citta";
import { lastricato } from "../anguicorte/comune/lastre";

const W = 3800;
const H = 2200;
export const CENTRO = { x: 1900, y: 1100, R: 760 } as const;
/** Le tre zampe, vicine: Zolla, Rocco, Zara. */
export const ZAMPE = [[1820, 1060], [1990, 1080], [1910, 1180]] as const;
const liscioIn = (x: number, y: number) => {
  const d = Math.hypot(x - CENTRO.x, y - CENTRO.y) / CENTRO.R;
  return Math.exp(-(((d - 0.94) / 0.13) ** 2)) + 0.4 * Math.exp(-(((d - 0.42) / 0.1) ** 2)) + 0.3 * clamp(1 - d);
};
// due lastre stanno ferme: quella delle tre zampe, e quella che Rocco tocca per prima (ep10 s06, s21)
const pianta = (c: CanvasRenderingContext2D, l: NomeLuce, gelo: number) =>
  lastricato(c, l, { w: W, h: H, seme: 6401, tinta: GRIGIA, gelo, y0: -60, file: [130, 110, 150, 120, 140, 110, 130, 130, 290, 140, 190, 120, 150, 130, 140, 150], ferme: [[8, 1685, 2130], [10, 3010, 3290]], liscio: liscioIn });
const asciutti = new Map<NomeLuce, HTMLCanvasElement>();

export const luogo: Luogo = {
  id: "anguicorte_cerchio",
  misura: { w: W, h: H, cx: 1900, cy: 1100, z0: 0.62, zMin: 0.52 },
  terra: () => CENTRO.y,
  strati: [
    {
      id: "pianta",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        pianta(c, l, gelata(l));
        crepa(c, l, [[560, 1500], [700, 1440], [830, 1500], [960, 1452]], 12);
        crepa(c, l, [[2900, 420], [3010, 480], [3140, 440], [3300, 510]], 8);
        return k;
      },
      vivo({ c }: Penna, f: Fotogramma) {
        const k = clamp(f.meteo.piena ?? 0);
        if (k <= 0 || !gelata(f.fondale)) return;
        let A = asciutti.get(f.fondale);
        if (!A) {
          A = tela(W, H);
          pianta(contesto(A), f.fondale, 0);
          asciutti.set(f.fondale, A);
        }
        const r = dado(6403);
        for (const [q, al] of [[1.12, 0.35], [1.05, 0.5], [0.98, 1]] as const) {
          const R = 330 * liscio(k) * q;
          const orlo = curva(Array.from({ length: 30 }, (_, i): P => {
            const s = R * (0.9 + 0.1 * Math.sin(i * 1.9) + 0.07 * r());
            return [1905 + Math.cos((i / 30) * TAU) * s, 1105 + Math.sin((i / 30) * TAU) * s * 0.94];
          }), 4, true);
          c.save();
          c.beginPath();
          orlo.forEach((p) => c.lineTo(p[0], p[1]));
          c.closePath();
          c.clip();
          c.globalAlpha = al;
          c.drawImage(A, 0, 0);
          c.restore();
        }
      },
    },
  ],
  aria,
};
