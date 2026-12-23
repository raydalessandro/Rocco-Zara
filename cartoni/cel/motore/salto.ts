// cartoni/cel/motore/salto.ts — un salto che pesa: si carica, vola, atterra e assorbe.
//
// Puro: dice dove sta il corpo e quanto è piegato a qualsiasi secondo. Come lo mostra il personaggio è cosa
// sua (`cast/<id>/salto.ts`). L'arco è quello di Papermotion (src/motion/Leap.ts), riscritto come funzione del tempo:
//   https://github.com/francozanardi/papermotion, commit 1c2e566, licenza MIT, Copyright (c) 2026 Franco Zanardi
//   (testo in cartoni/LICENZE_TERZI.md). Di nostro: la carica, l'atterraggio che assorbe, il tempo della scena.

import { clamp, lerp, liscio } from "./numeri";

interface Punto {
  x: number;
  y: number;
}
export interface Salto {
  /** quando le zampe lasciano terra, in secondi della scena */
  stacco: number;
  da: Punto;
  a: Punto;
  /** quanto sale sopra il più alto dei due punti, in px del mondo */
  alto: number;
  /** px al secondo quadrato: più bassa, più sospeso */
  gravita?: number;
  /** quanto dura la carica prima dello stacco, e quanto ci mette ad assorbire (secondi) */
  carica?: number;
  assorbe?: number;
}
export interface InSalto extends Punto {
  /** 0 allo stacco … 1 quando tocca */
  u: number;
  inAria: boolean;
  /** quanto è raccolto per partire, 0…1 */
  carica: number;
  /** quanto si schiaccia nell'atterrare, 0…1: sale in fretta e torna piano */
  assorbe: number;
  /** secondi dall'atterraggio (negativi: non ha ancora toccato) */
  toccato: number;
}

/** Quanto dura il volo, in secondi. */
export function volo({ da, a, alto, gravita = 2200 }: Pick<Salto, "da" | "a" | "alto" | "gravita">): { su: number; giu: number; tutto: number } {
  const cima = Math.min(da.y, a.y) - Math.max(1, alto);
  const su = Math.sqrt((2 * (da.y - cima)) / gravita);
  const giu = Math.sqrt((2 * (a.y - cima)) / gravita);
  return { su, giu, tutto: su + giu };
}

/** Il salto al tempo t. */
export function salta(t: number, s: Salto): InSalto {
  const { stacco, da, a, gravita = 2200, carica = 0.36, assorbe = 0.6 } = s;
  const { su, giu, tutto } = volo(s);
  const v = clamp(t - stacco, 0, tutto);
  const toccato = t - stacco - tutto;
  // si raccoglie, tiene un attimo, e si distende mentre parte
  const prima = t - stacco;
  const raccolto = liscio(clamp((prima + carica) / (carica * 0.7))) * (1 - liscio(clamp((prima + 0.1) / 0.16)));
  // chi cade da più in alto si piega di più
  const colpo = clamp((gravita * giu) / 1000, 0.25, 1);
  const w = clamp(toccato / assorbe);
  const piega = toccato <= 0 ? 0 : colpo * liscio(clamp(toccato / (assorbe * 0.22))) * (1 - liscio(clamp((w - 0.22) / 0.78)));
  return {
    x: v >= tutto ? a.x : lerp(da.x, a.x, v / tutto),
    y: v >= tutto ? a.y : da.y - gravita * su * v + 0.5 * gravita * v * v,
    u: v / tutto,
    inAria: v > 0 && v < tutto,
    carica: raccolto,
    assorbe: piega,
    toccato,
  };
}
