// Un molo basso sull'acqua ferma: lo stesso per l'orlo del regno e per Rivalba, con dietro
// cose diverse. A sinistra acqua aperta (la barca sta lì), a destra la riva.

import type { Luogo, NomeLuce, Strato } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { clamp, dado } from "../../../motore/numeri";
import { ciuffi } from "../../../attrezzi/mondo/ciuffi";
import { type Canneto, canneto, folto } from "../../../attrezzi/mondo/canne";
import { type Specchio, acquaViva, nebbia } from "../../../attrezzi/mondo/lago";
import { stendiErba } from "../../../attrezzi/mondo/natura";
import { colorePrato, prateria } from "../../../attrezzi/mondo/prateria";
import { aria } from "../../../attrezzi/mondo/tempesta";
import { conRiflesso, rompi, sciaDiLuna } from "./acqua";
import { VERDI_VESPRO, acquaVicina } from "./base";
import { assiVive, palo, passerella } from "./legni";
import { type MassoTondo, bagnasciuga, cima, ghiaia, massoTondo, riquadro } from "./sassi";

export const MW = 5000;
export const MH = 1800;
export const MOLO_MISURA: Luogo["misura"] = { w: MW, h: MH, cx: 2300, cy: 900, z0: 0.66, zMin: 0.61 };
/** Il molo: `da` è la testa, `y` dove poggiano le zampe; `acqua` la quota dove galleggia la barca, ormeggiata in `barca`. */
export const MOLO = { da: 1960, a: 4080, y: 1200, acqua: 1330, barca: 1020 } as const;
const riva = (x: number) => 1160 + 560 * Math.pow(clamp((4300 - x) / 620), 1.2) + Math.sin(x * 0.006) * 9;
const erba = (x: number) => 1176 + 640 * Math.pow(clamp((4720 - x) / 560), 1.3) + Math.sin(x * 0.008) * 8;
const VICINA: Specchio = { or: 1050, fondo: 1790, da: () => 0, a: (y) => (y < 1160 ? MW : 4300 - 620 * Math.pow(clamp((y - 1160) / 560), 1 / 1.2)), seme: 701, n: 520, scala: 1.1, mille: 5, davanti: [riquadro(MOLO.da, MOLO.a, MOLO.y - 100, MOLO.y + 72)] };
const CANNE: Canneto = { da: 4380, a: 5000, y: [1120, 1180], h: [380, 620], n: 230, seme: 703, fitto: (x) => clamp((x - 4380) / 240) };
const prato = prateria(MW, VERDI_VESPRO, { da: 4100, a: MW, alto: erba, fondo: 1790, fitto: 12, h: [28, 90], seme: 705, libero: (x, y) => y < erba(x) + 6 });
const MASSI: MassoTondo[] = [
  { x: 3960, y: 1420, w: 250, h: 120, seme: 707, acqua: true },
  { x: 3790, y: 1476, w: 130, h: 56, seme: 709, acqua: true },
  { x: 4330, y: 1330, w: 300, h: 150, seme: 711 },
];

const GIU = assiVive(MOLO.da, MOLO.a, 420, 723);
/** Il sasso tra il molo e la riva: ci si passa sopra per salire a bordo. */
const SASSO = MASSI[2];
const LARGO = SASSO.w * 0.36;
function terra(x: number): number {
  if (x < MOLO.a) return MOLO.y + (x > MOLO.da ? GIU(x) : 0);
  if (Math.abs(x - SASSO.x) <= LARGO) return cima(SASSO, x) + 14;
  return Math.max(MOLO.y, riva(x) + 34);
}

export function creaMolo(o: { id: string; fondo: readonly Strato[]; luna?: number }): Luogo {
  return {
    id: o.id,
    misura: MOLO_MISURA,
    terra,
    // davanti alle assi c'è l'acqua: lì non cade ombra
    orlo: (x) => (x > MOLO.da && x < MOLO.a ? MOLO.y + GIU(x) + 24 : 1800),
    // le assi, il sasso, la riva; dalla testa del molo in là c'è l'acqua
    tratti: [{ da: MOLO.da + 14, a: MOLO.a - 12 }, { da: SASSO.x - LARGO, a: SASSO.x + LARGO }, { da: SASSO.x + LARGO + 20, a: 1e5 }],
    strati: [
      ...o.fondo,
      {
        id: "molo",
        p: 1,
        dipingi(l: NomeLuce) {
          const k = tela(MW, MH);
          const c = contesto(k);
          acquaVicina(c, l, { w: MW, h: MH, alto: 1010, seme: 713 });
          folto(c, l, CANNE);
          ghiaia(c, l, { da: 3640, a: MW, alto: riva, fondo: MH, seme: 717 });
          bagnasciuga(c, l, riva, 3690, MW);
          conRiflesso(c, { w: MW, h: MH, y: MOLO.acqua, giu: 330, forza: 0.62, schiaccia: 1 }, (d) => {
            const r = dado(719);
            // due pali alti per gli ormeggi, alla testa del molo e più in là
            for (const [x, y] of [[MOLO.da - 60, 940], [MOLO.da + 640, 960]]) palo(d, l, x, y, MOLO.acqua, 34, r, 6);
            passerella(d, l, { da: MOLO.da, a: MOLO.a, y: MOLO.y + 26, acqua: MOLO.acqua, seme: 723, fondo: 96, passo: 420, giu: GIU });
          });
          rompi(c, l, { da: MOLO.da - 200, a: 3900, or: MOLO.acqua + 6, fondo: MOLO.acqua + 330, seme: 727, n: 240, v0: 0.6 });
          for (const m of MASSI) massoTondo(c, l, m);
          const e = contesto(tela(MW, MH));
          stendiErba(e, { w: MW, h: MH, alto: erba, colore: colorePrato(l, MW, VERDI_VESPRO), seme: 729 });
          c.drawImage(e.canvas, 4100, 0, MW - 4100, MH, 4100, 0, MW - 4100, MH);
          return k;
        },
        vivo(pn, f) {
          acquaViva(pn, f, VICINA);
          if (o.luna) sciaDiLuna(pn, f, { x: o.luna, m: MOLO_MISURA, p: 1, or: 1080, fondo: 1760, largo: 260, seme: 731 });
          canneto(pn, f, CANNE);
          prato.dietro(pn, f);
          nebbia(pn, f, { da: -200, a: MW + 200, y: 1120, h: 170, seme: 733, forza: 0.4 });
        },
      },
    ],
    vivo: prato.davanti,
    aria,
    primoPiano: ciuffi(["#6b6a3a", "#a8823c", "#ecca80"], 27),
  };
}
