// L'Altura: il dosso di roccia da cui la marmotta fa la guardia, e sotto tutto il lago.

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp } from "../../motore/numeri";
import { ciuffi } from "../../attrezzi/mondo/ciuffi";
import { nebbia } from "../../attrezzi/mondo/lago";
import { alPiede, albero, sottoI, stendiErba } from "../../attrezzi/mondo/natura";
import { colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { erbaTranne } from "../../attrezzi/mondo/suolo";
import { aria } from "../../attrezzi/mondo/tempesta";
import { conRiflesso } from "../vespro/comune/acqua";
import { VERDI_VESPRO, fondoDelLago } from "../vespro/comune/base";
import { colle } from "../vespro/comune/colli";
import { palafitta, passerella } from "../vespro/comune/legni";
import { type MassoTondo, massoTondo } from "../vespro/comune/sassi";

const W = 4000;
const H = 1800;
const OR = 560;
const TERRA = 1240;
const alto = (x: number) => 1170 + 330 * Math.pow(clamp((1500 - x) / 1500), 1.5) + Math.sin(x * 0.006) * 10 + Math.sin(x * 0.015) * 4;
/** La roccia della vedetta: il posto della marmotta è in cima. */
export const VEDETTA = { x: 2060, y: 950 } as const;
const ROCCE: MassoTondo[] = [
  { x: 2390, y: 1222, w: 620, h: 170, seme: 1303, piatto: 0.5 },
  { x: 2060, y: 1246, w: 560, h: 304, seme: 1301, piatto: 0.55 },
  { x: 1680, y: 1286, w: 220, h: 92, seme: 1305 },
  { x: 3180, y: 1230, w: 340, h: 130, seme: 1307 },
];
const dietro = sottoI(ROCCE.map((m) => ({ ...m, w: m.w / 2 })));
const prato = prateria(W, VERDI_VESPRO, { da: 0, a: W, alto, fondo: 1790, fitto: 12, h: [20, 74], seme: 1309, libero: dietro, fiori: { quanti: 0.02, colori: ["#fff6e0", "#c9a4d8"] } });

const MISURA: Luogo["misura"] = { w: W, h: H, cx: 1950, cy: 900, z0: 0.66, zMin: 0.61 };

export const luogo: Luogo = {
  id: "altura",
  misura: MISURA,
  terra: (x) => Math.max(TERRA, alto(x) + 40),
  suolo: erbaTranne(dietro),
  strati: [
    ...fondoDelLago({ misura: MISURA, w: W, h: H, or: OR, seme: 10, nubi: 10, luna: { x: 2700, y: 260, r: 50 } }),
    {
      id: "sotto",
      p: 0.4,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        conRiflesso(c, { w: W, h: H, y: 900, giu: 60, forza: 0.55, schiaccia: 0.9 }, (d) => {
          const C: [number, number][] = [[860, 74], [990, 62], [1130, 80], [1270, 66], [1420, 76], [2380, 70], [2520, 82], [2660, 64]];
          C.forEach(([x], i) => i && x - C[i - 1][0] < 200 && passerella(d, l, { da: C[i - 1][0] + 28, a: x - 28, y: 887, acqua: 901, seme: 1311 + i, s: 0.1, parapetto: true }));
          for (const [x, w] of C) palafitta(d, l, { x, acqua: 901, w, seme: x });
        });
        colle(c, l, { pts: [[-60, 960], [500, 1010], [1100, 1060], [1700, 1040], [2300, 1000], [3000, 960], [W + 60, 900]], base: 1500, scala: 1, velo: 0.24, seme: 1317, caldo: 0.1 });
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 920, h: 150, seme: 1319, forza: 0.9 }),
    },
    {
      id: "dosso",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const colore = colorePrato(l, W, VERDI_VESPRO);
        for (const [x, s] of [[3420, 640], [3640, 780], [3860, 700]]) albero(c, l, "abete", x, alto(x) + 30, s, 1321 + x);
        stendiErba(c, { w: W, h: H, alto, colore, seme: 1327 });
        for (const m of ROCCE) {
          massoTondo(c, l, m);
          alPiede(c, { ...m, y: m.y + 10, w: m.w * 0.5 }, colore, 40);
        }
        return k;
      },
      vivo: prato.dietro,
    },
  ],
  vivo: prato.davanti,
  aria,
  primoPiano: ciuffi(["#5d6039", "#94783c", "#dcbe7a"], 35),
};
