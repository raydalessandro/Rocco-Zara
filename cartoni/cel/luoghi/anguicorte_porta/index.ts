// La porta nord di Anguicorte: mura a filo, un vano squadrato, e dentro la strada dritta (ep10 s02, s20).

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { mix } from "../../motore/numeri";
import { nebbia } from "../../attrezzi/mondo/lago";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { INVERNO, distesa } from "../aperto/comune/distesa";
import { GRIGIA, gelata, mura, palazzo, profiloDiCitta, selciato } from "../anguicorte/comune/citta";

const W = 5000;
const H = 1800;
export const TERRA = 1340;
export const VANO = { x: 2500, w: 1080, cima: 330, base: 1190 } as const;

export const luogo: Luogo = {
  id: "anguicorte_porta",
  misura: { w: W, h: H, cx: 2500, cy: 900, z0: 0.66, zMin: 0.61 },
  terra: () => TERRA,
  strati: [
    ...distesa({ w: W, h: H, or: 900, seme: 15, nubi: 4, verdi: INVERNO }),
    {
      id: "dentro",
      p: 0.6,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        profiloDiCitta(c, l, { x: 2500, y: 960, w: 3000, h: 760, seme: 6101, velo: 0.26 });
        selciato(c, l, { da: 0, a: W, alto: () => 1100, fondo: 1500, seme: 6103, prima: 12, ultima: 44, gelo: gelata(l) });
        for (const [x, w, h] of [[1500, 420, 640], [1930, 420, 560], [3070, 420, 590], [3500, 420, 680]]) palazzo(c, l, { x, y: 1130, w, h, seme: 6105 + x, piani: 3, rango: 0.15, porta: 110 });
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 1080, h: 150, seme: 6107, forza: 0.8 }),
    },
    {
      id: "mura",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const { x, w, cima, base } = VANO;
        const [x0, x1] = [x - w / 2, x + w / 2];
        mura(c, l, { da: -20, a: W + 20, cima: 130, base, seme: 6109, passo: 620, corso: 58, vani: [[x0, x1]] });
        // l'architrave, un pezzo solo, e gli stipiti
        mura(c, l, { da: x0 - 4, a: x1 + 4, cima: 130, base: cima, seme: 6111, passo: 9000, corso: 66 });
        for (const [a, y, ww, h] of [[x0 - 70, cima - 96, w + 140, 96], [x0 - 70, cima, 70, base - cima], [x1, cima, 70, base - cima]]) {
          c.fillStyle = t(mix(GRIGIA[1], GRIGIA[2], 0.45));
          c.fillRect(a, y, ww, h);
          c.fillStyle = t("#f4f2ea");
          c.fillRect(a, y, ww, 9);
          c.fillStyle = "rgba(40,40,54,.3)";
          c.fillRect(a, y + h - 12, ww, 12);
        }
        c.fillStyle = "rgba(34,34,48,.4)";
        c.fillRect(x0, cima, 60, base - cima);
        c.fillRect(x0, cima, w, 40);
        selciato(c, l, { da: -20, a: W + 20, alto: () => base, fondo: H, seme: 6113, prima: 24, ultima: 104, gelo: gelata(l) });
        return k;
      },
    },
  ],
  aria,
};
