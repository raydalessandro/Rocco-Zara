// Il sentiero sopra Rivalba: terra battuta tra gli alberi, e tra i tronchi la città sull'acqua.
// Di notte la luna è doppia, in cielo e nel lago; prima dell'alba le due scendono affiancate.

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { dado, lerp, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { ciuffi } from "../../attrezzi/mondo/ciuffi";
import { nebbia } from "../../attrezzi/mondo/lago";
import { alPiede, stendiErba } from "../../attrezzi/mondo/natura";
import { colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { erbaTranne } from "../../attrezzi/mondo/suolo";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { conRiflesso, sciaDiLuna } from "../vespro/comune/acqua";
import { VERDI_VESPRO, fondoDelLago } from "../vespro/comune/base";
import { OLIVA, ORO, RUGGINE, alberoDAutunno, colle } from "../vespro/comune/colli";
import { palafitta, passerella } from "../vespro/comune/legni";
import { type MassoTondo, massoTondo } from "../vespro/comune/sassi";

const W = 5000;
const H = 1800;
const OR = 620;
/** Il sentiero scende verso destra: qui passano le zampe. */
export const sentiero = (x: number) => 1200 + 0.03 * (x - 1500) + Math.sin(x * 0.0021) * 16;
const alto = (x: number) => sentiero(x) - 62 + Math.sin(x * 0.008) * 9;
const sulSentiero = (x: number, y: number) => y > sentiero(x) - 34 && y < sentiero(x) + 96 + Math.sin(x * 0.013) * 10;
const prato = prateria(W, VERDI_VESPRO, { da: 0, a: W, alto, fondo: 1790, fitto: 12, h: [24, 86], seme: 1501, libero: sulSentiero, fiori: { quanti: 0.012, colori: ["#fff6e0"] } });
/** Gli alberi: x, altezza. In mezzo resta aperto sul lago. */
const ALBERI = [[180, 1080], [520, 960], [900, 1120], [1290, 980], [3420, 1060], [3820, 940], [4200, 1120], [4620, 1000], [4920, 1080]] as const;
const SASSI: MassoTondo[] = [
  { x: 1560, y: 1190, w: 170, h: 90, seme: 1503 },
  { x: 3170, y: 1238, w: 230, h: 130, seme: 1505 },
  { x: 3330, y: 1256, w: 110, h: 54, seme: 1507 },
];

const LUNA = { x: 2440, y: 230, r: 50 };
const MISURA: Luogo["misura"] = { w: W, h: H, cx: 2350, cy: 900, z0: 0.66, zMin: 0.61 };

export const luogo: Luogo = {
  id: "rivalba_sentiero",
  misura: MISURA,
  terra: (x) => Math.round(sentiero(x) + 40),
  suolo: erbaTranne(sulSentiero),
  strati: [
    ...fondoDelLago({ misura: MISURA, w: W, h: H, or: OR, seme: 12, nubi: 12, luna: LUNA }),
    {
      id: "citta",
      p: 0.42,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        conRiflesso(c, { w: W, h: H, y: 900, giu: 80, forza: 0.58, schiaccia: 0.9 }, (d) => {
          const C: [number, number][] = [[1240, 100], [1420, 86], [1620, 112], [1820, 92], [2560, 98], [2750, 116], [2950, 88], [3140, 104]];
          C.forEach(([x], i) => i && x - C[i - 1][0] < 260 && passerella(d, l, { da: C[i - 1][0] + 40, a: x - 40, y: 882, acqua: 901, seme: 1511 + i, s: 0.14, parapetto: true }));
          for (const [x, w] of C) palafitta(d, l, { x, acqua: 901, w, seme: x });
          [2070, 2130, 2205, 2280, 2340].forEach((x, i) => massoTondo(d, l, { x, y: 900, w: [46, 52, 70, 52, 46][i], h: [15, 20, 36, 20, 15][i], seme: 953 + i, piatto: 0.8, pancia: 1 }));
        });
        colle(c, l, { pts: [[-60, 960], [700, 1000], [1500, 1050], [2300, 1070], [3100, 1060], [4000, 1020], [W + 60, 980]], base: 1400, scala: 1.25, velo: 0.14, seme: 1513, caldo: 0.14 });
        return k;
      },
      vivo(pn, f) {
        sciaDiLuna(pn, f, { x: LUNA.x, m: MISURA, p: 0.42, or: 920, fondo: 1030, largo: 150, seme: 1517 });
        nebbia(pn, f, { da: -200, a: W + 200, y: 910, h: 140, seme: 1519, forza: 0.9 });
      },
    },
    {
      id: "sentiero",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const r = dado(1523);
        const colore = colorePrato(l, W, VERDI_VESPRO);
        ALBERI.forEach(([x, s], i) => alberoDAutunno(c, l, x, alto(x) + 26, s, 1525 + i * 3, [ORO, OLIVA, RUGGINE, ORO, OLIVA][i % 5]));
        stendiErba(c, { w: W, h: H, alto, colore, seme: 1529 });
        // la terra battuta: più chiara in mezzo, dove si passa
        for (let i = 0; i < 9000; i++) {
          const x = r() * W;
          const v = r();
          const m = 1 - Math.abs(v - 0.5) * 2;
          pennellata(c, x, lerp(sentiero(x) - 38, sentiero(x) + 100, v), 60 + r() * 80, 9 + v * 5, 0.03 + (r() - 0.5) * 0.12, t(mix(mix("#8a7050", "#c9ac7c", m), r() < 0.5 ? "#6f5a42" : "#dcc596", r() * 0.4)), r, 0.2 + 0.45 * m);
        }
        for (let i = 0; i < 260; i++) {
          const x = r() * W;
          c.fillStyle = t(mix("#7f7467", "#cfc2a8", r()));
          c.beginPath();
          c.ellipse(x, sentiero(x) - 26 + r() * 118, 4 + r() * 9, 3 + r() * 4, 0, 0, 7);
          c.fill();
        }
        // foglie cadute
        for (let i = 0; i < 1500; i++) {
          const x = ALBERI[Math.floor(r() * ALBERI.length)][0] + (r() + r() - 1) * 700;
          pennellata(c, x, alto(x) + 16 + Math.pow(r(), 1.3) * 480, 15, 7, r() * 3, t(mix("#c98a34", r() < 0.5 ? "#a5522c" : "#efc561", r())), r, 0.9);
        }
        for (const m of SASSI) {
          massoTondo(c, l, m);
          alPiede(c, { ...m, y: m.y + 8, w: m.w * 0.5 }, colore, 36);
        }
        return k;
      },
      vivo: prato.dietro,
    },
  ],
  vivo: prato.davanti,
  aria,
  primoPiano: ciuffi(["#6b6a3a", "#a8823c", "#ecca80"], 39),
};
