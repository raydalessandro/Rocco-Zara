// Il versante dei laghi: il mondo di Zara. Verde, in salita verso destra (la cima), con
// betulle e abeti a mezza strada che nella corsa sfilano via, e il lago sotto.

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { dado, lerp } from "../../motore/numeri";
import { ciuffi } from "../../attrezzi/mondo/ciuffi";
import { dipingiCielo, dipingiNuvole } from "../../attrezzi/mondo/cieli";
import { dipingiLontano, lontanoVivo } from "../soglia/comune/lontano";
import { alPiede, albero, bosco, stendiErba, masso, sottoI } from "../../attrezzi/mondo/natura";
import { type Verdi, colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { ERBA } from "../../attrezzi/mondo/suolo";
import { aria, cieloVivo } from "../../attrezzi/mondo/tempesta";

const W = 5200;
const H = 1900;
const OR = 960;
/** dove poggiano le zampe: si sale da sinistra (il lago) a destra (la cima) */
const terra = (x: number) => 1560 - x * 0.12 + Math.sin(x * 0.0023) * 26;
const alto = (x: number) => terra(x) - 52 + Math.sin(x * 0.0051 + 1) * 9;
/** la quinta di mezzo: un costone col bosco rado */
const mezzo = (x: number) => 1330 - x * 0.07 + Math.sin(x * 0.0031 + 2) * 34;

const VERDI: Verdi = { ombra: "#4f7d45", sole: "#93ab4c", fondo: "#3f6a3c", secco: "#b9bd5c", punta: "#e4ea94" };
const VERDI_MEZZO: Verdi = { ombra: "#4d7a50", sole: "#86a558", fondo: "#4c7a4c", secco: "#a8b868", punta: "#d8e098" };
const MASSI = [
  { x: 1180, y: terra(1180) - 14, w: 130, h: 92, seme: 3 },
  { x: 3080, y: terra(3080) - 18, w: 190, h: 150, seme: 15 },
  { x: 4500, y: terra(4500) - 12, w: 110, h: 74, seme: 22 },
];
const prato = prateria(W, VERDI, {
  da: 0, a: W, alto, fondo: 1880, fitto: 12, h: [30, 96], seme: 61, libero: sottoI(MASSI),
  fiori: { quanti: 0.06, colori: ["#fffaf0", "#ffd24d", "#a9a4e6", "#f0b8d0"] },
});
const VISTA = { w: W, h: H, or: OR, riva: W + 600 };

export const luogo: Luogo = {
  id: "soglia_laghi",
  misura: { w: W, h: H, cx: 2600, cy: 960, z0: 0.66, zMin: 0.6 },
  terra,
  suolo: ERBA,
  strati: [
    { id: "cielo", p: 0.1, dipingi: (l) => dipingiCielo(l, { w: W, h: H, or: OR }) },
    { id: "nuvole", p: 0.16, deriva: 3.2, dipingi: (l, n) => dipingiNuvole(l, n + 3, { w: W, h: H, or: OR }), vivo: (pn, f) => cieloVivo(pn, f, { w: W, or: OR }) },
    { id: "lontano", p: 0.3, dipingi: (l) => dipingiLontano(l, VISTA), vivo: lontanoVivo(VISTA) },
    {
      id: "bosco",
      p: 0.62,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        stendiErba(c, { w: W, h: H, alto: mezzo, colore: colorePrato(l, W, VERDI_MEZZO), seme: 67 });
        const r = dado(91);
        const alberi: [number, number, number, "betulla" | "abete"][] = [];
        // a gruppi, con larghi vuoti da cui si vede il lago
        for (const [gx, n] of [[420, 5], [1240, 3], [1900, 6], [2820, 3], [3460, 5], [4300, 4], [4900, 5]])
          for (let i = 0; i < n; i++) alberi.push([gx + (r() - 0.5) * 420, 10 + r() * 90, 230 + Math.pow(r(), 1.3) * 480, r() < 0.55 ? "betulla" : "abete"]);
        alberi.sort((a, b) => a[1] - b[1]);
        bosco(c, l, { da: 0, a: W, y: (x) => mezzo(x) + 16, h: (x) => 40 + 34 * Math.sin(x * 0.004), seme: 33, fitto: 0.5, scala: 1.5 });
        alberi.forEach(([x, dy, s, tipo], i) => albero(c, l, tipo, x, mezzo(x) + dy, s * lerp(0.85, 1.15, dy / 100), 200 + i));
        return k;
      },
    },
    {
      id: "prato",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const colore = colorePrato(l, W, VERDI);
        stendiErba(c, { w: W, h: H, alto, colore, seme: 71 });
        for (const m of MASSI) {
          masso(c, l, { ...m, muschio: 1 });
          alPiede(c, m, colore, 46);
        }
        return k;
      },
      vivo: prato.dietro,
    },
  ],
  vivo: prato.davanti,
  aria,
  primoPiano: ciuffi(["#3f6a34", "#6f8f3f", "#cfd87a"], 9),
};
