// La riva dei villaggi: passerelle su pali, barche tirate a secco, reti che gocciolano,
// e il masso da cui il Custode ascolta.

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp, dado, lerp, mix } from "../../motore/numeri";
import { ciuffi } from "../../attrezzi/mondo/ciuffi";
import { type Canneto, canneto, folto } from "../../attrezzi/mondo/canne";
import { type Specchio, acquaViva, nebbia } from "../../attrezzi/mondo/lago";
import { colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { alPiede, stendiErba } from "../../attrezzi/mondo/natura";
import { aria } from "../../attrezzi/mondo/tempesta";
import { conRiflesso, stendiAcqua } from "../vespro/comune/acqua";
import { VERDI_VESPRO, acquaVicina, fondoDelLago } from "../vespro/comune/base";
import { colle } from "../vespro/comune/colli";
import { type Rete, barcaInSecco, gocceDiRete, palafitta, passerella, reti } from "../vespro/comune/legni";
import { type MassoTondo, bagnasciuga, cima, contorno, ghiaia, massoTondo, riquadro } from "../vespro/comune/sassi";

const W = 5400;
const H = 1800;
const OR = 800;
const TERRA = 1240;
/** dove l'acqua tocca la ghiaia: a sinistra il lago viene avanti */
const riva = (x: number) => 1128 + 560 * Math.pow(clamp((1150 - x) / 1150), 1.5) + Math.sin(x * 0.005) * 9 + Math.sin(x * 0.013) * 5;
/** a destra comincia il prato */
const prato0 = (x: number) => 1150 + 760 * Math.pow(clamp((4900 - x) / 1300), 1.5) + Math.sin(x * 0.007) * 10;

/** Dove stanno le cose, per chi ci mette i personaggi. */
export const PASSERELLA = { da: 0, a: 900, y: 1196 } as const;
export const BARCHE = [1560, 2420] as const;
const RETE: Rete = { x: 3130, y: 1190, w: 700, h: 430, seme: 503 };
const MASSO: MassoTondo = { x: 4060, y: 1216, w: 760, h: 330, seme: 505, piatto: 0.9 };
/** La cima del masso del Custode. */
export const CUSTODE = { x: MASSO.x, y: Math.round(cima(MASSO, MASSO.x)) + 14 } as const;
const MASSI: MassoTondo[] = [{ x: 3640, y: 1244, w: 210, h: 104, seme: 507 }, { x: 4500, y: 1250, w: 260, h: 130, seme: 511 }, { x: 1010, y: 1196, w: 170, h: 84, seme: 513, acqua: true }, { x: 1130, y: 1172, w: 96, h: 44, seme: 515, acqua: true }];

const VICINA: Specchio = { or: 1040, fondo: 1700, da: () => 0, a: (y) => (y < 1130 ? W : 1150 - 1150 * Math.pow(clamp((y - 1128) / 560), 1 / 1.5)), seme: 517, n: 300, scala: 1.1, mille: 5, davanti: [...[MASSO, ...MASSI].map(contorno), ...BARCHE.map((x, i) => riquadro(x - [400, 330][i], x + [400, 330][i], 1010, 1200)), riquadro(0, PASSERELLA.a, 1040, PASSERELLA.y + 70)] };
const CANNE: Canneto = { da: 4760, a: 5400, y: [1120, 1180], h: [330, 540], n: 210, seme: 519, fitto: (x) => clamp((x - 4760) / 260) };
const prato = prateria(W, VERDI_VESPRO, { da: 3700, a: W, alto: prato0, fondo: 1790, fitto: 12, h: [26, 84], seme: 521, libero: (x, y) => y < prato0(x) + 6 || y > 1790 });

export const luogo: Luogo = {
  id: "vespro_riva",
  misura: { w: W, h: H, cx: 2500, cy: 900, z0: 0.66, zMin: 0.61 },
  terra: (x) => Math.max(TERRA, riva(x) + 30),
  strati: [
    ...fondoDelLago({ w: W, h: H, or: OR, seme: 1, nubi: 2 }),
    {
      id: "villaggio",
      p: 0.6,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        c.save();
        c.beginPath();
        c.rect(0, 962, W, H);
        c.clip();
        stendiAcqua(c, l, { da: 0, a: W, or: 962, fondo: 1500, seme: 523, v0: 0.3 });
        c.restore();
        // l'acqua di qui nasce sfumando in quella in fondo
        c.globalCompositeOperation = "destination-out";
        const g = c.createLinearGradient(0, 962, 0, 1024);
        g.addColorStop(0, "rgba(0,0,0,1)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g;
        c.fillRect(0, 940, W, 84);
        c.globalCompositeOperation = "source-over";
        conRiflesso(c, { w: W, h: H, y: 1022, giu: 230, forza: 0.6, schiaccia: 0.92 }, (d) => {
          // la riva che gira dietro le case, col suo bosco
          colle(d, l, { pts: [[-80, 700], [300, 640], [760, 700], [1180, 800], [1560, 950], [1760, 1018]], base: 1020, scala: 1.5, velo: 0.14, seme: 537, caldo: 0.12 });
          colle(d, l, { pts: [[3280, 1018], [3560, 930], [3980, 800], [4500, 690], [5000, 640], [W + 80, 660]], base: 1020, scala: 1.5, velo: 0.14, seme: 539, caldo: 0.06 });
          const case_ = [[780, 340], [1330, 300], [1900, 380], [2900, 330], [3430, 360], [4420, 340]];
          const ponti: [number, number][] = [[200, 610], [950, 1180], [1480, 1710], [2090, 2360], [2620, 2730], [3060, 3250], [3610, 4250], [4590, 5100]];
          ponti.forEach(([a, b], i) => passerella(d, l, { da: a, a: b, y: 958, acqua: 1024, seme: 527 + i, s: 0.42, parapetto: true, fondo: 20 }));
          for (const [x, w] of case_) palafitta(d, l, { x, acqua: 1024, w, seme: x + 1 });
        });
        return k;
      },
      vivo: (pn, f) => {
        acquaViva(pn, f, { or: 1010, fondo: 1240, da: () => 0, a: () => W, seme: 531, n: 260, scala: 0.7, mille: 2 });
        nebbia(pn, f, { da: -200, a: W + 200, y: 1030, h: 130, seme: 533, forza: 0.7 });
      },
    },
    {
      id: "riva",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        // l'acqua vicina solo a sinistra, dove il lago viene avanti
        const a = contesto(tela(1500, H));
        acquaVicina(a, l, { w: 1500, h: H, alto: 1060, seme: 541, sfuma: 90 });
        a.globalCompositeOperation = "destination-in";
        const g = a.createLinearGradient(1000, 0, 1500, 0);
        g.addColorStop(0, "rgba(0,0,0,1)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        a.fillStyle = g;
        a.fillRect(0, 0, 1500, H);
        c.drawImage(a.canvas, 0, 0);
        const colore = colorePrato(l, W, VERDI_VESPRO);
        folto(c, l, CANNE);
        ghiaia(c, l, { da: 0, a: W, alto: riva, fondo: H, seme: 547 });
        // la ghiaia bagnata all'orlo
        bagnasciuga(c, l, riva, 0, W);
        conRiflesso(c, { w: W, h: H, y: 1330, giu: 1, forza: 0 }, (d) => passerella(d, l, { da: -40, a: PASSERELLA.a, y: PASSERELLA.y, acqua: 1318, seme: 551, parapetto: true, fondo: 86 }));
        for (const m of MASSI.filter((q) => q.acqua)) massoTondo(c, l, m);
        barcaInSecco(c, l, { x: BARCHE[0], y: 1196, l: 860, seme: 553, ang: -0.035 });
        barcaInSecco(c, l, { x: BARCHE[1], y: 1186, l: 720, seme: 557, ang: 0.03, verso: -1 });
        reti(c, l, RETE);
        massoTondo(c, l, MASSO);
        // il prato, che scende sulla ghiaia a ciuffi
        const e = contesto(tela(W, H));
        stendiErba(e, { w: W, h: H, alto: prato0, colore, seme: 559 });
        c.drawImage(e.canvas, 3700, 0, W - 3700, H, 3700, 0, W - 3700, H);
        for (const m of MASSI.filter((q) => !q.acqua)) massoTondo(c, l, m);
        const r = dado(563);
        for (let i = 0; i < 26; i++) alPiede(c, { x: lerp(3700, 4700, r()), y: 1240 + r() * 300, w: 30 + r() * 40, h: 10, seme: 565 + i }, (x, y, v) => mix(colore(x, y, v), "#b9a26a", 0.2), 34);
        return k;
      },
      vivo(pn, f) {
        acquaViva(pn, f, VICINA);
        canneto(pn, f, CANNE);
        gocceDiRete(pn, f, RETE);
        prato.dietro(pn, f);
      },
    },
  ],
  vivo: prato.davanti,
  aria,
  primoPiano: ciuffi(["#6b6a3a", "#a8823c", "#ecca80"], 23),
};
