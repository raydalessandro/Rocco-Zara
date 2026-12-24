// Il mercato vecchio: banchi consumati, un muro grigio in fondo, la crepa che fuma, e in mezzo
// pietre più lise, in un cerchio largo, come intorno a qualcosa che non c'è più (ep10).

import type { Fotogramma, Luogo, NomeLuce, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp, dado, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { nebbia } from "../../attrezzi/mondo/lago";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { trave } from "../vespro/comune/legni";
import { type Banco, banco } from "../forterocca/comune/banchi";
import { INVERNO, distesa } from "../aperto/comune/distesa";
import { crepa, frammento, gelata, muraglia, palazzo, profiloDiCitta, selciato } from "../anguicorte/comune/citta";
import { fumo } from "../../attrezzi/mondo/fumo";

const W = 6400;
const H = 1800;
export const TERRA = 1340;
/** Il muro in fondo, dove sta ferma Zolla. */
export const MURO = { x: 3150, y: 1240 } as const;
/** La crepa: sottile, e fuma appena. */
export const CREPA = { x: 2440, y: 1420 } as const;
/** Il cerchio consumato: centro e raggi. Da sopra è `anguicorte_cerchio`. */
export const CERCHIO = { x: 3150, y: 1400, a: 1000, b: 128 } as const;
/** La mezza spirale nel muro basso. */
export const MEZZA = { x: 5130, y: 1060, w: 250, h: 210 } as const;
/** L'albero spoglio delle gazze: dove si posano. */
export const RAMI = [[1290, 520], [1010, 610], [1560, 640], [1180, 400]] as const;
const BANCHI: readonly Banco[] = [
  { x: 640, y: 1216, w: 620, seme: 6201, merce: "ceste", tinte: ["#7f7a74", "#c9c2b0"] },
  { x: 1980, y: 1210, w: 560, seme: 6203, merce: "niente", tinte: ["#77706c", "#beb6a6"] },
  { x: 4300, y: 1210, w: 600, seme: 6205, merce: "pelli", tinte: ["#6f7480", "#c4c0b4"] },
];

function albero(c: CanvasRenderingContext2D, l: NomeLuce): void {
  const r = dado(6207);
  const [x, y] = [1240, 1216];
  trave(c, l, [x, y], [x + 26, 800], 64, 0.3, r);
  trave(c, l, [x + 22, 860], [x - 60, 400], 34, 0.36, r);
  for (const [a, b, g] of [[[x + 20, 830], [RAMI[2][0], RAMI[2][1]], 26], [[x + 6, 760], [RAMI[1][0], RAMI[1][1]], 22], [[x - 24, 600], [RAMI[0][0], RAMI[0][1]], 18], [[1010, 610], [890, 520], 10], [[1560, 640], [1690, 520], 12], [[1420, 712], [1500, 560], 11], [[1290, 520], [1370, 400], 9], [[1190, 470], [1110, 350], 9], [[1100, 660], [1060, 500], 9]] as const) trave(c, l, a as [number, number], b as [number, number], g, 0.36, r);
}
export const luogo: Luogo = {
  id: "anguicorte_mercato",
  misura: { w: W, h: H, cx: 3150, cy: 930, z0: 0.68, zMin: 0.61 },
  terra: () => TERRA,
  strati: [
    ...distesa({ w: W, h: H, or: 900, seme: 17, nubi: 5, verdi: INVERNO }),
    {
      id: "quartieri",
      p: 0.5,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        profiloDiCitta(c, l, { x: 3700, y: 1000, w: 5200, h: 900, seme: 6209, velo: 0.24 });
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 980, h: 200, seme: 6211, forza: 0.8 }),
    },
    {
      id: "piazza",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const g = gelata(l);
        for (const [x, w, h, p] of [[300, 640, 660, 4], [2060, 700, 560, 3], [4260, 620, 600, 3], [6060, 700, 720, 4]]) palazzo(c, l, { x, y: 1180, w, h, seme: 6213 + x, piani: p, rango: 0.08, porta: 0 });
        // il muro grigio, nudo
        muraglia(c, l, { da: 2410, a: 3950, alto: () => 560, fondo: 1186, corso: 62, seme: 6215 });
        selciato(c, l, {
          da: 0, a: W, alto: () => 1180, fondo: H, seme: 6217, prima: 22, ultima: 90, gelo: g,
          liscio(x, y) {
            const d = Math.hypot((x - CERCHIO.x) / CERCHIO.a, (y - CERCHIO.y) / CERCHIO.b);
            return Math.exp(-(((d - 0.9) / 0.16) ** 2)) + 0.35 * clamp(1 - d);
          },
        });
        // il muro basso, col primo segno: mezza spirale tagliata netta
        muraglia(c, l, { da: 4720, a: 5640, alto: () => 940, fondo: 1204, corso: 66, seme: 6219 });
        c.fillStyle = t(g ? "#f2f6fb" : "#cfcfca");
        c.fillRect(4712, 926, 936, 20);
        frammento(c, l, { ...MEZZA, che: "spirale", seme: 6221, R: 150, dx: 120 });
        albero(c, l);
        const r = dado(6223);
        for (const b of BANCHI) {
          banco(c, l, b);
          for (let i = 0; i < 60; i++) pennellata(c, b.x + (r() - 0.5) * b.w, b.y - r() * 30, 70, 9, 0, t(mix("#6d6862", "#a49a8a", r())), r, 0.25);
        }
        // il gelo apre crepe sottili; una sola fuma
        for (const [x, y, s] of [[1500, 1330, 1], [4050, 1350, 0.9], [3560, 1560, 1.2], [5300, 1440, 1]]) crepa(c, l, [[x - 90 * s, y - 10], [x - 30 * s, y + 8], [x + 24 * s, y - 8], [x + 100 * s, y + 12]], 5);
        crepa(c, l, [[CREPA.x - 230, CREPA.y + 26], [CREPA.x - 120, CREPA.y - 4], [CREPA.x - 30, CREPA.y + 6], [CREPA.x + 60, CREPA.y - 8], [CREPA.x + 150, CREPA.y + 14], [CREPA.x + 250, CREPA.y - 6]], 17);
        return k;
      },
    },
  ],
  vivo(pn: Penna, f: Fotogramma) {
    fumo(pn, f, { x: CREPA.x, y: CREPA.y - 4, alto: 380, largo: 40, seme: 6225 });
  },
  aria,
};
