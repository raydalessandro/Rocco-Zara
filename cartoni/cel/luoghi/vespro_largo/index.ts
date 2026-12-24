// Il largo: l'acqua di mezzo, grigia con dentro l'oro, e nessun posto dove essere di passaggio.

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { acquaViva, nebbia } from "../../attrezzi/mondo/lago";
import { aria } from "../../attrezzi/mondo/tempesta";
import { sciaDiLuna } from "../vespro/comune/acqua";
import { acquaVicina, fondoDelLago } from "../vespro/comune/base";

const W = 5000;
const H = 1800;
const OR = 760;
/** Dove galleggia la barca. */
export const ACQUA = 1300;

const LUNA = { x: 3100, y: 320, r: 46 };
const MISURA: Luogo["misura"] = { w: W, h: H, cx: 2500, cy: 900, z0: 0.66, zMin: 0.61 };

export const luogo: Luogo = {
  id: "vespro_largo",
  misura: MISURA,
  terra: () => ACQUA,
  strati: [
    ...fondoDelLago({ misura: MISURA, w: W, h: H, or: OR, largo: true, seme: 4, nubi: 3, luna: LUNA }),
    {
      id: "acqua",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        acquaVicina(contesto(k), l, { w: W, h: H, alto: 960, seme: 761, sfuma: 210 });
        return k;
      },
      vivo(pn, f) {
        acquaViva(pn, f, { or: 1000, fondo: 1790, da: () => 0, a: () => W, seme: 763, n: 620, scala: 1.15, mille: 5 });
        sciaDiLuna(pn, f, { x: LUNA.x, m: MISURA, p: 1, or: 1020, fondo: 1760, largo: 300, seme: 767 });
        nebbia(pn, f, { da: -200, a: W + 200, y: 1040, h: 190, seme: 769, forza: 0.55 });
      },
    },
  ],
  aria,
};
