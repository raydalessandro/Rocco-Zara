// Quello che tutti i luoghi del lago hanno uguale: il cielo, il lago in fondo, l'acqua vicina.

import type { Fotogramma, Luogo, NomeLuce, Penna, Strato } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { clamp, dado, lerp, liscio, mix } from "../../../motore/numeri";
import { pennellata, sfuma } from "../../../motore/pittura";
import { dipingiCielo, dipingiNuvole } from "../../../attrezzi/mondo/cieli";
import { type Specchio, acquaViva, nebbia } from "../../../attrezzi/mondo/lago";
import type { Verdi } from "../../../attrezzi/mondo/prateria";
import { cieloVivo } from "../../../attrezzi/mondo/tempesta";
import { tono } from "../../../attrezzi/mondo/tavolozza";
import { P_LUNA, acquaVespro, luna, oro, sciaDiLuna } from "./acqua";
import { type VistaLago, dipingiLago } from "./colli";

/** L'erba d'autunno. */
export const VERDI_VESPRO: Verdi = { ombra: "#747a45", sole: "#bfa550", fondo: "#5d6339", secco: "#d0a95a", punta: "#f1dc94" };

export interface Fondo extends VistaLago {
  /** la luna, nel mondo degli strati lontani */
  luna?: { x: number; y: number; r: number };
  /** la misura del luogo: serve a tenere la scia sotto la luna */
  misura?: Luogo["misura"];
  /** sposta il disegno delle nuvole */
  nubi?: number;
}
/** Cielo, nuvole e lago in fondo: i primi strati di ogni luogo di qui. */
export function fondoDelLago(F: Fondo): Strato[] {
  const { w, h, or } = F;
  const L = F.luna ?? { x: w * 0.64, y: or * 0.42, r: 46 };
  const S: Specchio = { or, fondo: Math.min(F.fondo ?? h, or + 460), da: () => 0, a: () => w, seme: 301 + (F.seme ?? 0), n: Math.round(w * 0.11), mille: 2.2 };
  return [
    {
      id: "cielo",
      p: 0.1,
      dipingi: (l) => dipingiCielo(l, { w, h, or }),
    },
    { id: "nuvole", p: 0.14, deriva: 2.6, dipingi: (l, n) => dipingiNuvole(l, n + (F.nubi ?? 0), { w, h, or }), vivo: (pn, f) => cieloVivo(pn, f, { w, or }) },
    {
      // la luna sta davanti ai veli di nuvola: qui è sempre una notte pulita
      id: "luna",
      p: P_LUNA,
      dipingi(l) {
        const k = l === "notteLuna" ? tela(w / 2, h / 2) : tela(8, 8);
        const c = contesto(k);
        c.scale(0.5, 0.5);
        if (l === "notteLuna") luna(c, { w, or, ...L, seme: 307 });
        return k;
      },
    },
    {
      id: "lago",
      p: 0.26,
      dipingi: (l) => dipingiLago(l, F),
      vivo(pn, f) {
        acquaViva(pn, f, S);
        sciaDiLuna(pn, f, { x: L.x, m: F.misura ?? { w, h, cx: w / 2, cy: h / 2, z0: 0.66, zMin: 0.61 }, p: 0.26, or: or + 4, fondo: or + 420, largo: 120, seme: 311 });
        nebbia(pn, f, { da: -200, a: w + 200, y: or + 40, h: 110, seme: 313 });
        nebbia(pn, f, { da: -200, a: w + 200, y: or - 30, h: 90, seme: 317, forza: 0.7 });
      },
    },
  ];
}

/** L'acqua vicina, sul piano di chi recita: in alto sfuma in quella lontana. */
export function acquaVicina(c: CanvasRenderingContext2D, luce: NomeLuce, o: { w: number; h: number; alto: number; seme: number; sfuma?: number }): void {
  const S = acquaVespro(luce);
  const r = dado(o.seme);
  const velo = o.sfuma ?? 130;
  const scuro = tono(luce)("#4a5d68");
  const g = c.createLinearGradient(0, o.alto, 0, o.h);
  const at = (v: number) => sfuma(S, lerp(0.42, 1, v));
  g.addColorStop(0, `${at(0)}00`);
  g.addColorStop(velo / (o.h - o.alto), at(velo / (o.h - o.alto)));
  for (const v of [0.35, 0.6, 1]) g.addColorStop(v, at(v));
  c.fillStyle = g;
  c.fillRect(0, o.alto, o.w, o.h - o.alto);
  for (let i = 0; i < (o.w * (o.h - o.alto)) / 520; i++) {
    const v = Math.pow(r(), 0.9);
    const y = lerp(o.alto, o.h, v);
    const chiara = r() < 0.24;
    pennellata(c, r() * o.w, y, 80 + r() * 190, 5 + v * 16, 0, mix(at(clamp(v + (r() - 0.5) * 0.14)), chiara ? oro(luce) : scuro, r() * (chiara ? 0.36 : 0.26)), r, 0.42 * liscio((y - o.alto) / velo));
  }
}
export type { Fotogramma, Luogo, Penna };
