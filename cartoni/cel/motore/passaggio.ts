// cartoni/cel/motore/passaggio.ts — girando, niente appare e niente sparisce di colpo.
//
// Un segno sulla pelle si assottiglia mentre gira via (`affiora`); un pezzo che passa da dietro a davanti lo fa un
// poco per volta (`passa`): per qualche grado c'è in tutti e due i posti, e quello davanti affiora.

import type { Penna } from "./contratti";
import { contesto, tela } from "./inchiostro";
import { clamp, liscio } from "./numeri";

/** Quanto è affiorato: 0 finché `v` non supera `da`, 1 da `a` in poi. */
export const affiora = (v: number, da: number, a: number): number => liscio(clamp((v - da) / (a - da)));

const tele = new WeakMap<HTMLCanvasElement, CanvasRenderingContext2D[]>();
/** quanti veli sono aperti adesso, uno dentro l'altro: ognuno ha la sua tela */
let aperti = 0;

/** Dipinge con forza `k`: tutto insieme su una tela a parte, poi posato. A 0 niente, a 1 come sempre. */
export function velo(pn: Penna, k: number, fai: (pn: Penna) => void): void {
  if (k <= 0.004) return;
  if (k >= 0.996) return fai(pn);
  const { c } = pn;
  const { width, height } = c.canvas;
  let pila = tele.get(pn.maschera.canvas);
  if (!pila) tele.set(pn.maschera.canvas, (pila = []));
  let v = pila[aperti];
  if (!v || v.canvas.width !== width || v.canvas.height !== height) v = pila[aperti] = contesto(tela(width, height));
  v.save();
  v.setTransform(1, 0, 0, 1, 0, 0);
  v.clearRect(0, 0, width, height);
  v.setTransform(c.getTransform());
  aperti++;
  fai({ ...pn, c: v });
  aperti--;
  v.restore();
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha *= k;
  c.drawImage(v.canvas, 0, 0);
  c.restore();
}

/** Un pezzo e il suo posto rispetto a un altro: quanto è davanti (0…1). Dietro si dipinge finché quello davanti non lo copre. */
export const passa = (davanti: number) => ({
  dietro: davanti < 0.996,
  /** la forza di quello davanti */
  sopra: davanti,
});
