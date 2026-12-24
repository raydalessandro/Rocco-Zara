// La tana degli Ospiti: una cupola di canne vicino all'acqua, e il lago nella notte.

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { type P, clamp, dado, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { type Canneto, canneto, folto } from "../../attrezzi/mondo/canne";
import { ciuffi } from "../../attrezzi/mondo/ciuffi";
import { type Specchio, acquaViva, nebbia } from "../../attrezzi/mondo/lago";
import { alPiede, stendiErba } from "../../attrezzi/mondo/natura";
import { colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { erbaTranne } from "../../attrezzi/mondo/suolo";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { conRiflesso } from "../vespro/comune/acqua";
import { VERDI_VESPRO, acquaVicina, fondoDelLago } from "../vespro/comune/base";
import { colle } from "../vespro/comune/colli";
import { palafitta, passerella, tanaDiCanne } from "../vespro/comune/legni";
import { type MassoTondo, bagnasciuga, contorno, massoTondo } from "../vespro/comune/sassi";

const W = 4400;
const H = 1800;
const OR = 800;
const TERRA = 1250;
const riva = (x: number) => 1150 + 420 * Math.pow(clamp((1100 - x) / 1100), 1.4) + Math.sin(x * 0.005) * 9 + Math.sin(x * 0.012) * 5;
const alto = (x: number) => riva(x) + 26 + Math.sin(x * 0.009) * 6;
/** La tana, e la sua bocca: chi ci dorme sta in `x`, sulla `terra`. */
export const TANA = { x: 2760, bocca: { x: 2700, w: 800, h: 520 } } as const;
/** Dove dorme Rocco, fuori. */
export const FUORI = { x: 1560 } as const;

const SASSI: MassoTondo[] = [{ x: 1030, y: riva(1030) + 40, w: 230, h: 116, seme: 643 }, { x: 820, y: riva(820) + 20, w: 130, h: 60, seme: 645, acqua: true }];
/** la cupola della tana, da un piede all'altro */
const CUPOLA: P[] = Array.from({ length: 41 }, (_, i) => {
  const u = i / 20 - 1;
  return [TANA.x + u * 620, TERRA - 6 - 760 * Math.pow(1 - u * u, 1 / 2.3)];
});
const VICINA: Specchio = { or: 1040, fondo: 1580, da: () => 0, a: (y) => (y < 1150 ? W : 1100 - 1100 * Math.pow(clamp((y - 1150) / 420), 1 / 1.4)), seme: 601, n: 340, scala: 1.1, mille: 5, davanti: [CUPOLA, ...SASSI.map(contorno)] };
const CANNE: Canneto = {
  da: 3080, a: 4400, y: [1120, 1200], h: [380, 640], n: 460, seme: 607, specchio: 60,
  fitto: (x) => clamp((x - 3080) / 260) * (0.75 + 0.25 * Math.sin(x * 0.011)),
};
const CANNE_SX: Canneto = { da: 0, a: 520, y: [1500, 1600], h: [420, 660], n: 80, seme: 613, fitto: (x) => clamp((520 - x) / 260) };
const libero = (x: number, y: number) => Math.abs(x - TANA.bocca.x) < TANA.bocca.w * 0.52 && y < TERRA + 14;
const prato = prateria(W, VERDI_VESPRO, { da: 0, a: W, alto, fondo: 1790, fitto: 12, h: [26, 88], seme: 617, libero });

const MISURA: Luogo["misura"] = { w: W, h: H, cx: 2100, cy: 900, z0: 0.66, zMin: 0.61 };

export const luogo: Luogo = {
  id: "vespro_tana",
  misura: MISURA,
  terra: (x) => Math.max(TERRA, riva(x) + 40),
  suolo: erbaTranne(libero),
  strati: [
    ...fondoDelLago({ misura: MISURA, w: W, h: H, or: OR, seme: 2, nubi: 4, luna: { x: 1750, y: 330, r: 46 } }),
    {
      id: "villaggio",
      p: 0.5,
      dipingi(l) {
        const k = tela(W, H);
        conRiflesso(contesto(k), { w: W, h: H, y: 980, giu: 150, forza: 0.55, schiaccia: 0.92 }, (d) => {
          colle(d, l, { pts: [[2300, 978], [2620, 900], [3050, 780], [3600, 690], [W + 80, 640]], base: 978, scala: 1.4, velo: 0.16, seme: 619 });
          for (const [a, b] of [[2360, 2520], [2760, 2960], [3180, 3560]]) passerella(d, l, { da: a, a: b, y: 940, acqua: 982, seme: 621 + a, s: 0.3, parapetto: true, fondo: 14 });
          for (const [x, w] of [[2640, 250], [3070, 220], [3690, 260]]) palafitta(d, l, { x, acqua: 982, w, seme: x });
        });
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 1000, h: 120, seme: 623, forza: 0.8 }),
    },
    {
      id: "riva",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        acquaVicina(c, l, { w: W, h: H, alto: 1000, seme: 631 });
        const colore = colorePrato(l, W, VERDI_VESPRO);
        folto(c, l, CANNE);
        const e = contesto(tela(W, H));
        stendiErba(e, { w: W, h: H, alto, colore, seme: 641 });
        bagnasciuga(c, l, riva, 0, W);
        c.drawImage(e.canvas, 0, 0);
        for (const m of SASSI) massoTondo(c, l, m);
        // l'ombra della tana, lontano dalla luna
        const t = tono(l);
        const r = dado(647);
        for (let i = 0; i < 260; i++) pennellata(c, TANA.x - TAVOLOZZE[l].lato * 180 + (r() + r() - 1) * 760, TERRA + 4 + (r() - 0.5) * 60, 90 + r() * 80, 12, 0, t("#3f4634"), r, 0.3);
        tanaDiCanne(c, l, { x: TANA.x, y: TERRA - 6, w: 1240, h: 760, seme: 653, bocca: TANA.bocca });
        // le canne sparse davanti alla soglia, e l'erba al piede
        for (let i = 0; i < 260; i++) pennellata(c, TANA.bocca.x + (r() + r() - 1) * 520, TERRA + 8 + r() * 46, 70 + r() * 80, 5, (r() - 0.5) * 0.7, t(mix("#8a6d42", "#d8b978", r())), r, 0.75);
        for (const x of [TANA.x - 560, TANA.x + 500, TANA.x + 610]) alPiede(c, { x, y: TERRA - 4, w: 110, h: 10, seme: 659 + x }, colore, 54);
        return k;
      },
      vivo(pn, f) {
        acquaViva(pn, f, VICINA);
        canneto(pn, f, CANNE);
        prato.dietro(pn, f);
      },
    },
  ],
  vivo(pn, f) {
    prato.davanti(pn, f);
    canneto(pn, f, CANNE_SX);
  },
  aria,
  primoPiano: ciuffi(["#5d6039", "#94783c", "#dcbe7a"], 25),
};
