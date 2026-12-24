// Il mercato delle conche: i banchi sulla banchina, l'acqua dietro, e un tetto basso dove si posa
// la gazza (ep05 s07-s08).

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp, dado } from "../../motore/numeri";
import { aria } from "../../attrezzi/mondo/tempesta";
import { type Banco, banco, cesta, rotolo } from "../forterocca/comune/banchi";
import type { Citta } from "../forterocca/comune/citta";
import { acquaDiConca, dietroLaConca, specchio } from "../forterocca/comune/conche";
import { CALCE, OCRA, casa, lastrico, muro } from "../forterocca/comune/pietra";
import { type Salto, salto, saltoVivo } from "../forterocca/comune/salti";

const W = 5200;
const H = 1800;
export const TERRA = 1300;
/** Il colmo del tetto basso: la gazza ci sta sopra, e sotto c'è posto per il ratto. */
export const TETTO = { x: 1500, y: 560, terra: 1210 } as const;
/** Il vuoto tra due banchi, dove il tasso sta fermo ad ascoltare. */
export const TRA_I_BANCHI = { x: 3010, y: 1262 } as const;
const BANCHI: readonly Banco[] = [
  { x: 420, y: 1196, w: 640, seme: 2801, merce: "corde", tinte: ["#5f7f8c", "#e6dcc0"] },
  { x: 2480, y: 1200, w: 720, seme: 2803, merce: "pesce", tinte: ["#b4603f", "#ecdcb2"] },
  { x: 3560, y: 1200, w: 760, seme: 2805, merce: "ceste", tinte: ["#c79a45", "#f0e4c4"] },
  { x: 4560, y: 1196, w: 700, seme: 2807, merce: "corde", tinte: ["#6f8a5c", "#e9dfc0"] },
];
const CITTA: Citta = {
  seme: 2811,
  fondo: 1060,
  gradoni: [
    { y: 440, da: 2100, a: 4100, vasca: 3080, mezza: 110, casa: 120 },
    { y: 640, da: 1700, a: 4500, vasca: 3210, mezza: 150, casa: 146 },
    { y: 850, da: 1300, a: 4900, vasca: 3080, mezza: 200, casa: 170 },
  ],
  torri: [[2600, 0, 100, 300], [4120, 1, 110, 320]],
};
const BOCCA: Salto = { x: 3010, w: 170, y0: 880, y1: 1012, seme: 2813 };
const S = specchio({ w: W, or: 1020, fondo: 1150, seme: 2815 });

export const luogo: Luogo = {
  id: "forterocca_mercato",
  misura: { w: W, h: H, cx: 2500, cy: 900, z0: 0.66, zMin: 0.61 },
  terra: () => TERRA,
  strati: [
    ...dietroLaConca({ w: W, h: H, or: 580, seme: 17, nubi: 3, citta: CITTA, velo: 0.4 }),
    {
      id: "acqua",
      p: 0.86,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        muro(c, l, { da: 0, a: W, alto: () => 850, fondo: 1016, corso: 40, seme: 2817, vecchio: 0.5, bagnato: (x, y) => clamp((y - 950) / 50) + clamp(1.3 - Math.abs(x - BOCCA.x) / 150) });
        acquaDiConca(c, l, { da: 0, a: W, or: 1010, fondo: 1300, seme: 2819 });
        salto(c, l, BOCCA);
        return k;
      },
      vivo(pn, f) {
        S(pn, f);
        saltoVivo(pn, f, BOCCA);
      },
    },
    {
      id: "banchina",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const r = dado(2821);
        casa(c, l, { x: 1500, y: 1176, w: 760, h: 480, seme: 2823, porta: true, nodi: true, tinta: OCRA, piani: 1 });
        casa(c, l, { x: -60, y: 1176, w: 560, h: 720, seme: 2825, tinta: CALCE });
        casa(c, l, { x: 5190, y: 1176, w: 640, h: 700, seme: 2827, porta: true, tinta: CALCE });
        lastrico(c, l, { da: 0, a: W, alto: () => 1150, fondo: H, seme: 2829, prima: 20, ultima: 90 });
        for (const b of BANCHI) banco(c, l, b);
        for (const [x, y, w] of [[1990, 1226, 150], [2070, 1250, 130], [4060, 1230, 150], [3140, 1204, 116], [860, 1220, 140]] as const) cesta(c, l, x, y, w, 2831 + x, r() < 0.5 ? ["#5f7684", "#a9bcc2", "#dfe6e2"] : undefined);
        for (const [x, y] of [[2210, 1262], [3950, 1262], [1040, 1244]]) rotolo(c, l, x, y, 160, 2833 + x);
        return k;
      },
    },
  ],
  aria,
};
