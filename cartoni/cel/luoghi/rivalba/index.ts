// Rivalba, il cuore del regno: una cosa posata bene sull'acqua. Passerelle, tetti di canna,
// e in mezzo i Massi del Consiglio, lisci di zampe. Con la piena (ep04) l'acqua arriva a filo.

import type { Fotogramma, Luogo, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { acquaViva, nebbia } from "../../attrezzi/mondo/lago";
import { aria } from "../../attrezzi/mondo/tempesta";
import { conRiflesso, rompi, sciaDiLuna } from "../vespro/comune/acqua";
import { acquaVicina, fondoDelLago } from "../vespro/comune/base";
import { citta, colleDelleCoppelle } from "../vespro/comune/citta";
import { type Rete, assiVive, gocceDiRete, palafitta, palo, passerella, reti } from "../vespro/comune/legni";
import { lenzuolo, schiuma } from "../vespro/comune/piena";
import { type MassoTondo, cima, contorno, massoTondo, riquadro } from "../vespro/comune/sassi";
import { dado } from "../../motore/numeri";

const W = 6200;
const H = 1800;
const OR = 800;
/** L'acqua di sempre, e quanto sale al punto più alto della piena. */
export const ACQUA = 1330;
export const SALE = 122;
/** Il piano delle passerelle, a sinistra e a destra dei massi. */
export const PASSERELLE = [{ da: -40, a: 1330 }, { da: 4900, a: 6240 }] as const;
export const PIANO = 1180;
const GIU = PASSERELLE.map((q, i) => assiVive(q.da, q.a, 400, 983 + i));

const masso = (x: number, w: number, h: number, seme: number): MassoTondo => ({ x, y: ACQUA, w, h, seme, acqua: true, piatto: 0.8, pancia: 30 });
/** I Massi del Consiglio, da sinistra; il quarto è quello da cui si parla. */
const M: readonly MassoTondo[] = [masso(1620, 450, 150, 951), masso(2110, 470, 182, 952), masso(2610, 500, 214, 953), masso(3180, 640, 360, 954), masso(3750, 520, 216, 955), masso(4240, 470, 180, 956), masso(4670, 400, 148, 957)];
/** Dove poggiano le zampe su ogni masso. */
export const MASSI = M.map((m) => ({ x: m.x, y: Math.round(cima(m, m.x)) + 12, largo: Math.round(m.w * 0.7) }));
export const ALTO = MASSI[3];
const RETE: Rete = { x: 5480, y: 1300, w: 560, h: 330, seme: 961, campate: 1 };

const DAVANTI = [...M.map(contorno), ...PASSERELLE.map((q) => riquadro(q.da, q.a, 960, PIANO + 88)), riquadro(5200, 5760, 960, 1300)];
const livello = (f: Fotogramma) => ACQUA + 4 - SALE * (f.meteo.piena ?? 0);

const LUNA = { x: 3420, y: 300, r: 46 };
const MISURA: Luogo["misura"] = { w: W, h: H, cx: 3100, cy: 900, z0: 0.66, zMin: 0.61 };

export const luogo: Luogo = {
  id: "rivalba",
  misura: MISURA,
  terra(x) {
    if (x < PASSERELLE[0].a) return PIANO + GIU[0](x);
    if (x > PASSERELLE[1].da) return PIANO + GIU[1](x);
    for (const m of M) if (Math.abs(x - m.x) < m.w * 0.48) return cima(m, x) + 12;
    return ACQUA;
  },
  // davanti alle assi c'è l'acqua: lì non cade ombra
  orlo(x) {
    const i = x < PASSERELLE[0].a ? 0 : x > PASSERELLE[1].da ? 1 : -1;
    return i < 0 ? H : PIANO + 66 + GIU[i](x);
  },
  // le passerelle, i sette massi, e in mezzo l'acqua: la zampa si posa dove il masso è ancora in piano
  tratti: [{ da: -1e5, a: PASSERELLE[0].a - 20 }, ...M.map((m) => ({ da: m.x - m.w * 0.42, a: m.x + m.w * 0.42 })), { da: PASSERELLE[1].da + 20, a: 1e5 }],
  strati: [
    ...fondoDelLago({ misura: MISURA, w: W, h: H, or: OR, seme: 6, nubi: 5, luna: LUNA }),
    colleDelleCoppelle({ w: W, h: H, p: 0.34, x: 3900, y: 880, alto: 420 }),
    citta({ w: W, h: H, p: 0.56, y: 980, seme: 965, case_: [[900, 250], [1330, 280], [1800, 240], [2230, 270], [3900, 260], [4330, 290], [4800, 250], [5230, 270]], boschi: [[-300, 1500, 250], [4700, 6600, 230]] }),
    {
      id: "massi",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        acquaVicina(c, l, { w: W, h: H, alto: 1010, seme: 971 });
        // le due case vicine, dietro le passerelle
        conRiflesso(c, { w: W, h: H, y: 1262, giu: 420, forza: 0.6, schiaccia: 0.95 }, (d) => {
          palafitta(d, l, { x: 470, acqua: 1262, w: 760, seme: 973, alta: 0.24, portico: 1 });
          palafitta(d, l, { x: 5950, acqua: 1262, w: 700, seme: 977, alta: 0.24, portico: -1 });
        });
        conRiflesso(c, { w: W, h: H, y: ACQUA, giu: 340, forza: 0.62 }, (d) => {
          const r = dado(979);
          for (const x of [1395, 4830]) palo(d, l, x, 970, ACQUA, 34, r, 5);
          PASSERELLE.forEach((q, i) => passerella(d, l, { ...q, y: PIANO + 42, acqua: ACQUA, seme: 983 + i, fondo: 96, passo: 400, giu: GIU[i] }));
          reti(d, l, RETE);
          for (const m of M) massoTondo(d, l, { ...m, acqua: false, pancia: 2 });
        });
        rompi(c, l, { da: 0, a: W, or: ACQUA + 20, fondo: ACQUA + 360, seme: 989, n: 420, v0: 0.6 });
        for (const m of M) massoTondo(c, l, m);
        return k;
      },
      vivo(pn: Penna, f: Fotogramma) {
        const P = f.meteo.piena ?? 0;
        if (P > 0) {
          const y = livello(f);
          const corrente = 70 * f.meteo.verso;
          lenzuolo(pn, f, { da: -700, a: W + 700, y, fondo: H, corrente, forza: P * 5 });
          M.forEach((m, i) => schiuma(pn, f, { x: m.x, y: y + 4, w: m.w * 0.94, corrente, forza: P, seme: 991 + i }));
          for (let i = 0; i < 4; i++) for (const q of PASSERELLE) schiuma(pn, f, { x: q.da + 120 + i * 370, y: y + 6, w: 60, corrente, forza: P, seme: 1001 + i });
        } else acquaViva(pn, f, { or: 1050, fondo: 1790, da: () => 0, a: () => W, seme: 1011, n: 640, scala: 1.1, mille: 5, davanti: DAVANTI });
        sciaDiLuna(pn, f, { x: LUNA.x, m: MISURA, p: 1, or: ACQUA + 30, fondo: 1760, largo: 280, seme: 1013 });
        gocceDiRete(pn, f, RETE);
        nebbia(pn, f, { da: -200, a: W + 200, y: 1120, h: 170, seme: 1017, forza: 0.4 });
      },
    },
  ],
  aria,
};
