// L'approdo: una lingua di sassi dove le rive cominciano a stringersi. In fondo alla
// stretta, piccole, le case da cui arrivano le voci.

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { type P, clamp, curva, dado, mix } from "../../motore/numeri";
import { type Canneto, canneto, folto } from "../../attrezzi/mondo/canne";
import { ciuffi } from "../../attrezzi/mondo/ciuffi";
import { type Specchio, acquaViva, nebbia } from "../../attrezzi/mondo/lago";
import { alPiede, legno } from "../../attrezzi/mondo/natura";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { conRiflesso } from "../vespro/comune/acqua";
import { acquaVicina, fondoDelLago } from "../vespro/comune/base";
import { palafitta, passerella } from "../vespro/comune/legni";
import { type MassoTondo, bagnasciuga, contorno, ghiaia, massoTondo } from "../vespro/comune/sassi";

const W = 4800;
const H = 1800;
const OR = 800;
/** Dove galleggia la barca, a sinistra della punta. */
export const ACQUA = 1300;
const TERRA = 1262;
/** La punta della lingua, dove si scende. */
export const PUNTA = { x: 1700 } as const;
const riva = (x: number) => 1196 + 480 * Math.pow(clamp((1980 - x) / 640), 1.7) - 46 * clamp((x - 2200) / 2200) + Math.sin(x * 0.006) * 10 + Math.sin(x * 0.015) * 5;

const CANNE: Canneto = { da: 3960, a: 4800, y: [1070, 1140], h: [340, 580], n: 300, seme: 803, specchio: 90, fitto: (x) => clamp((x - 3960) / 260) * (0.7 + 0.3 * Math.sin(x * 0.013)) };
const MASSI: MassoTondo[] = [
  { x: 1500, y: 1392, w: 220, h: 104, seme: 805, acqua: true },
  { x: 1310, y: 1470, w: 110, h: 44, seme: 807, acqua: true },
  { x: 2320, y: 1214, w: 330, h: 170, seme: 809 },
  { x: 2540, y: 1226, w: 150, h: 72, seme: 811 },
  { x: 3560, y: 1208, w: 420, h: 220, seme: 813 },
  { x: 3850, y: 1230, w: 190, h: 90, seme: 815 },
];
const VICINA: Specchio = { or: 1040, fondo: 1700, da: () => 0, a: (y) => (y < 1190 ? W : 1980 - 640 * Math.pow(clamp((y - 1196) / 480), 1 / 1.7)), seme: 801, n: 440, scala: 1.1, mille: 5, davanti: MASSI.map(contorno) };

export const luogo: Luogo = {
  id: "vespro_approdo",
  misura: { w: W, h: H, cx: 2400, cy: 900, z0: 0.66, zMin: 0.61 },
  terra: (x) => Math.max(TERRA, riva(x) + 34),
  strati: [
    ...fondoDelLago({ w: W, h: H, or: OR, stretta: true, seme: 5, nubi: 6 }),
    {
      id: "case",
      p: 0.34,
      dipingi(l) {
        const k = tela(W, H);
        conRiflesso(contesto(k), { w: W, h: H, y: 850, giu: 50, forza: 0.5, schiaccia: 0.9 }, (d) => {
          passerella(d, l, { da: 2230, a: 2590, y: 836, acqua: 851, seme: 821, s: 0.1, parapetto: true });
          for (const [x, w] of [[2270, 66], [2350, 54], [2440, 74], [2530, 58]]) palafitta(d, l, { x, acqua: 851, w, seme: x });
        });
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: 1500, a: 3300, y: 850, h: 70, seme: 823, forza: 1 }),
    },
    {
      id: "lingua",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        acquaVicina(c, l, { w: W, h: H, alto: 1000, seme: 827 });
        folto(c, l, CANNE);
        ghiaia(c, l, { da: 1240, a: W, alto: riva, fondo: H, seme: 829, fitta: 1.15 });
        bagnasciuga(c, l, riva, 1340, W);
        for (const m of MASSI) massoTondo(c, l, m);
        // un legno portato dall'acqua, sbiancato
        const r = dado(831);
        const tronco: P[] = curva([[2880, 1330], [3040, 1296], [3220, 1300], [3400, 1262]], 8);
        const col = (s: number) => t(mix("#6d6258", "#e4d6bc", s));
        for (const [d, s, g] of [[0, 0.15, 44], [-8, 0.62, 28], [-14, 0.95, 11]])
          for (let i = 1; i < tronco.length; i++) {
            c.strokeStyle = col(s);
            c.lineCap = "round";
            c.lineWidth = g * (1 - (i / tronco.length) * 0.45);
            c.beginPath();
            c.moveTo(tronco[i - 1][0], tronco[i - 1][1] + d);
            c.lineTo(tronco[i][0], tronco[i][1] + d);
            c.stroke();
          }
        legno(c, col, [3180, 1290], -1.0, 130, 14, r, 2);
        legno(c, col, [3370, 1262], -0.35, 110, 12, r, 2);
        // ciuffi d'erba tra i sassi, più fitti verso terra
        for (let i = 0; i < 46; i++) alPiede(c, { x: 2300 + Math.pow(r(), 0.6) * 2500, y: 1230 + r() * r() * 420, w: 26 + r() * 60, h: 10, seme: 833 + i }, () => t(mix("#7c8046", "#c2a657", r())), 44);
        return k;
      },
      vivo(pn, f) {
        acquaViva(pn, f, VICINA);
        canneto(pn, f, CANNE);
      },
    },
  ],
  aria,
  primoPiano: ciuffi(["#6b6a3a", "#a8823c", "#ecca80"], 29),
};
