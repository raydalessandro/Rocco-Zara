// I fuochi alti: il campo sulla cresta, la sera prima delle Pietre (ep08 s10). I fuochi si
// accendono col buio (tramonto o notte, con LUCE_TORCE) e calano se la regia mette `meteo.piena`
// da 0 a 1: è quanto il giurato ha parlato.

import type { Fotogramma, Luogo, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { dado } from "../../motore/numeri";
import { profilo } from "../../attrezzi/mondo/natura";
import { aria } from "../../attrezzi/mondo/tempesta";
import { trave } from "../vespro/comune/legni";
import { massoTondo } from "../vespro/comune/sassi";
import { faville, fiamma } from "../forterocca/comune/fuochi";
import { eNotte } from "../forterocca/comune/pietra";
import { pianoDiRoccia } from "../orlo/comune/cresta";
import { fondoDelMare } from "../orlo/comune/mare";

const W = 4800;
const H = 1800;
export const TERRA = 1310;
/** Il fuoco grande, in mezzo ai due che parlano; gli altri, dietro. */
export const FUOCO = { x: 2420, y: 1286, h: 230 } as const;
const ALTRI = [[760, 1010, 70], [1500, 976, 56], [2900, 960, 54], [3560, 972, 62], [4240, 1000, 74]] as const;
const dorso = profilo([[-40, 960], [1000, 980], [2100, 940], [3200, 930], [4100, 960], [W + 40, 900]]);

export const luogo: Luogo = {
  id: "fuochi_alti",
  misura: { w: W, h: H, cx: 2400, cy: 920, z0: 0.68, zMin: 0.61 },
  terra: () => TERRA,
  strati: [
    ...fondoDelMare({ w: W, h: H, or: 620, seme: 7, nubi: 5, fermo: 0.6 }),
    {
      id: "campo",
      p: 0.66,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        pianoDiRoccia(c, l, { da: 0, a: W, alto: dorso, fondo: 1400, seme: 4801, erba: 0.8 });
        const r = dado(4803);
        for (const [x, y, h] of ALTRI) {
          for (let i = 0; i < 4; i++) trave(c, l, [x - h * 0.7, y + 4 - (i % 2) * 12], [x + h * 0.7, y - (1 - (i % 2)) * 14], h * 0.16, 0.3, r);
          for (const d of [-1.4, 1.5]) massoTondo(c, l, { x: x + d * h, y: y + 12, w: h * 0.42, h: h * 0.34, seme: 4805 + x + d });
        }
        return k;
      },
      vivo(pn: Penna, f: Fotogramma) {
        if (!eNotte(f.fondale) && f.fondale !== "tramonto") return;
        for (const [x, y, h] of ALTRI) fiamma(pn, f, { x, y: y - 6, h, seme: x, lume: 5 });
      },
    },
    {
      id: "cresta",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const r = dado(4807);
        pianoDiRoccia(c, l, { da: 0, a: W, alto: (x) => 1150 + Math.sin(x * 0.003) * 16, fondo: H, seme: 4809, erba: 0.7 });
        for (const [x, w, h] of [[520, 330, 290], [860, 150, 100], [4180, 370, 330]]) massoTondo(c, l, { x, y: 1216, w, h, seme: x });
        const q = FUOCO;
        c.fillStyle = "rgba(40,34,38,.5)";
        c.beginPath();
        c.ellipse(q.x, q.y + 10, 210, 40, 0, 0, 7);
        c.fill();
        for (let i = 0; i < 6; i++) trave(c, l, [q.x - 130 + r() * 30, q.y + 12 - (i % 3) * 20], [q.x + 130 - r() * 30, q.y - 8 + ((i * 2) % 3) * 12], 26, 0.26, r);
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2;
          massoTondo(c, l, { x: q.x + Math.cos(a) * 220, y: q.y + 30 + Math.sin(a) * 36, w: 46 + r() * 16, h: 40 + r() * 14, seme: 4811 + i });
        }
        return k;
      },
      vivo(pn: Penna, f: Fotogramma) {
        const k = 1 - 0.72 * (f.meteo.piena ?? 0);
        const q = FUOCO;
        if (!eNotte(f.fondale) && f.fondale !== "tramonto") return;
        fiamma(pn, f, { ...q, seme: 3, lume: 5.4, forza: k });
        for (const d of [-1, 1]) fiamma(pn, f, { x: q.x + d * 62, y: q.y + 4, h: q.h * 0.58, seme: 5 + d, lume: 0, forza: k });
        faville(pn, f, { x: q.x, y: q.y - 120, alto: 620, largo: 120, n: Math.round(16 * k), seme: 4813 });
      },
    },
  ],
  aria,
};
