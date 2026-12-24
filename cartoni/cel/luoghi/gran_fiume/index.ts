// Il Gran Fiume: acqua, e acqua, e l'altra riva non c'è (ep12 s20-s23). Con `notteLuna` una luce
// piccola ci scorre sopra: è l'ultima inquadratura del primo film, e si tiene a lungo.

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp, dado, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { type Canneto, canneto, folto } from "../../attrezzi/mondo/canne";
import { dipingiCielo, dipingiNuvole } from "../../attrezzi/mondo/cieli";
import { type Specchio, acquaViva, nebbia } from "../../attrezzi/mondo/lago";
import { foschia, stendiErba } from "../../attrezzi/mondo/natura";
import { type Verdi, colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { DURO, ERBA } from "../../attrezzi/mondo/suolo";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria, cieloVivo } from "../../attrezzi/mondo/tempesta";
import { P_LUNA, luna, sciaDiLuna, stendiAcqua } from "../vespro/comune/acqua";
import { bagnasciuga, ghiaia } from "../vespro/comune/sassi";

const W = 6400;
const H = 1800;
const OR = 800;
export const TERRA = 1400;
const LUNA = { x: 3500, y: 330, r: 34 };
const VERDI: Verdi = { ombra: "#7b754d", sole: "#b9a55f", fondo: "#625e40", secco: "#cdb271", punta: "#ecdba4" };
/** Dove l'acqua tocca la riva. */
const riva = (x: number) => 1268 + Math.sin(x * 0.0031) * 16 + Math.sin(x * 0.011) * 5;
const prato = (x: number) => riva(x) + 120 + Math.sin(x * 0.004 + 2) * 16;
const MISURA = { w: W, h: H, cx: 3200, cy: 900, z0: 0.66, zMin: 0.61 };
const LARGO: Specchio = { or: OR + 3, fondo: 1300, da: () => 0, a: () => W, seme: 7701, n: 460, scala: 0.8, mille: 2 };
const VICINA: Specchio = { or: 1090, fondo: 1290, da: () => 0, a: () => W, seme: 7703, n: 190, scala: 1.1, mille: 4 };
/** Il canneto si apre qui: tra `da` e `a` si vede il fiume. */
export const APERTURA = { da: 2100, a: 4500 } as const;
const cespi = (x: number) => 0.74 + 0.26 * Math.sin(x * 0.009 + 1) * Math.sin(x * 0.0037);
const K1: Canneto = { da: -60, a: APERTURA.da, y: [1240, 1330], h: [420, 700], n: 420, seme: 7705, fitto: (x) => clamp((APERTURA.da - x) / 420), alte: cespi };
const K2: Canneto = { da: APERTURA.a, a: W + 60, y: [1240, 1330], h: [420, 700], n: 390, seme: 7707, fitto: (x) => clamp((x - APERTURA.a) / 420), alte: cespi };
const erba = prateria(W, VERDI, { da: 0, a: W, alto: prato, fondo: 1790, fitto: 12, h: [24, 76], seme: 7709 });

export const luogo: Luogo = {
  id: "gran_fiume",
  misura: MISURA,
  terra: () => TERRA,
  suolo: (x, y) => (y > prato(x) ? ERBA : DURO),
  strati: [
    { id: "cielo", p: 0.1, dipingi: (l) => dipingiCielo(l, { w: W, h: H, or: OR }) },
    { id: "nuvole", p: 0.13, deriva: 2, dipingi: (l, n) => dipingiNuvole(l, n + 6, { w: W, h: H, or: OR }), vivo: (pn, f) => cieloVivo(pn, f, { w: W, or: OR }) },
    {
      id: "luna",
      p: P_LUNA,
      dipingi(l) {
        const k = l === "notteLuna" ? tela(W / 2, H / 2) : tela(8, 8);
        const c = contesto(k);
        c.scale(0.5, 0.5);
        if (l === "notteLuna") luna(c, { w: W, or: OR, ...LUNA, seme: 7711 });
        return k;
      },
    },
    {
      id: "fiume",
      p: 0.4,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        stendiAcqua(c, l, { da: 0, a: W, or: OR, fondo: 1500, seme: 7713 });
        foschia(c, l, W, OR + 6, 40, 60);
        return k;
      },
      vivo(pn, f) {
        acquaViva(pn, f, LARGO);
        sciaDiLuna(pn, f, { x: LUNA.x, m: MISURA, p: 0.4, or: OR + 6, fondo: 1330, largo: 84, seme: 7715 });
        nebbia(pn, f, { da: -200, a: W + 200, y: OR + 20, h: 90, seme: 7717, forza: 0.9 });
      },
    },
    {
      id: "riva",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        ghiaia(c, l, { da: -20, a: W + 20, alto: riva, fondo: 1520, seme: 7719, fitta: 0.7 });
        bagnasciuga(c, l, riva, 0, W);
        const q = tela(W, H);
        stendiErba(contesto(q), { w: W, h: H, alto: prato, colore: colorePrato(l, W, VERDI), seme: 7721 });
        c.drawImage(q, 0, 0);
        const r = dado(7723);
        for (let i = 0; i < 900; i++) {
          const x = r() * W;
          pennellata(c, x, prato(x) + (r() - 0.4) * 26, 50, 9, (r() - 0.5) * 0.5, t(mix("#7b7148", "#c4ac68", r())), r, 0.5);
        }
        folto(c, l, K1);
        folto(c, l, K2);
        return k;
      },
      vivo(pn, f) {
        acquaViva(pn, f, VICINA);
        canneto(pn, f, K1);
        canneto(pn, f, K2);
        erba.dietro(pn, f);
      },
    },
  ],
  vivo: erba.davanti,
  aria,
};
