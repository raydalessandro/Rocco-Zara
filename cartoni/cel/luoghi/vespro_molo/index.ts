// Il molo basso da cui si parte per il cuore del regno (ep02): la barca di Brénta sta a sinistra.

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { nebbia } from "../../attrezzi/mondo/lago";
import { conRiflesso } from "../vespro/comune/acqua";
import { fondoDelLago } from "../vespro/comune/base";
import { colle } from "../vespro/comune/colli";
import { palafitta, passerella } from "../vespro/comune/legni";
import { MH, MOLO, MW, creaMolo } from "../vespro/comune/molo";

export { MOLO };
/** Dove galleggia la barca. */
export const ACQUA = MOLO.acqua;

export const luogo: Luogo = creaMolo({
  id: "vespro_molo",
  fondo: [
    ...fondoDelLago({ w: MW, h: MH, or: 800, seme: 3, nubi: 1 }),
    {
      id: "villaggio",
      p: 0.56,
      dipingi(l) {
        const k = tela(MW, MH);
        conRiflesso(contesto(k), { w: MW, h: MH, y: 1010, giu: 200, forza: 0.6, schiaccia: 0.92 }, (d) => {
          colle(d, l, { pts: [[2760, 1008], [3100, 920], [3560, 790], [4100, 680], [4600, 620], [MW + 80, 600]], base: 1008, scala: 1.5, velo: 0.14, seme: 741, caldo: 0.1 });
          for (const [a, b] of [[2860, 3010], [3270, 3440], [3760, 4080]]) passerella(d, l, { da: a, a: b, y: 956, acqua: 1012, seme: 743 + a, s: 0.38, parapetto: true, fondo: 18 });
          for (const [x, w] of [[3140, 300], [3600, 340], [4240, 330]]) palafitta(d, l, { x, acqua: 1012, w, seme: x });
        });
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: MW + 200, y: 1010, h: 120, seme: 747, forza: 0.7 }),
    },
  ],
});
