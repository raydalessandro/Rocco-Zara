// cartoni/cel/luoghi/soglia/comune/figurina.ts — le cose che si muovono ma sono dipinte come i luoghi: si
// dipingono una volta per luce, e poi si spostano, si girano e si ingrandiscono come una figurina.

import type { NomeLuce } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { TAU } from "../../../motore/numeri";

type C = CanvasRenderingContext2D;
const album = new Map<string, HTMLCanvasElement>();

export interface Figurina {
  /** il nome, con dentro tutto quello che ne cambia l'aspetto */
  id: string;
  w: number;
  h: number;
  /** il punto della tela che va a finire in (x, y), e attorno a cui gira */
  px: number;
  py: number;
  dipingi(c: C, l: NomeLuce): void;
}
export function figurina(c: C, l: NomeLuce, o: Figurina, x: number, y: number, s = 1, gira = 0): void {
  const id = `${o.id} ${l}`;
  let k = album.get(id);
  if (!k) {
    k = tela(o.w, o.h);
    o.dipingi(contesto(k), l);
    album.set(id, k);
  }
  c.save();
  c.translate(x, y);
  c.rotate(gira);
  c.scale(s, s);
  c.drawImage(k, -o.px, -o.py);
  c.restore();
}

/** L'ombra di una cosa piccola posata: morbida ai bordi, più chiara se la cosa è in aria. */
export function ombretta(c: C, x: number, y: number, a: number, b = a * 0.16, forza = 0.5): void {
  if (forza <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(a, b);
  const g = c.createRadialGradient(0, 0, 0.1, 0, 0, 1);
  g.addColorStop(0, `rgba(52,46,66,${forza})`);
  g.addColorStop(0.6, `rgba(52,46,66,${forza * 0.6})`);
  g.addColorStop(1, "rgba(52,46,66,0)");
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, 1, 0, TAU);
  c.fill();
  c.restore();
}

/** I cerchi nell'acqua dopo un tocco, `t` secondi fa. */
export function cerchi(c: C, x: number, y: number, t: number, grande = 1, quanti = 3): void {
  for (let i = 0; i < quanti; i++) {
    const q = t - i * 0.4;
    if (q <= 0 || q > 3.6) continue;
    const R = (14 + 190 * (1 - Math.exp(-q * 0.75))) * grande;
    c.save();
    c.globalAlpha = 0.8 * Math.pow(1 - q / 3.6, 1.3) * Math.min(1, q * 7);
    c.strokeStyle = "#fff8e2";
    c.lineWidth = (6.5 - q * 1.2) * Math.sqrt(grande);
    c.beginPath();
    c.ellipse(x, y, R, R * 0.34, 0, 0, TAU);
    c.stroke();
    c.restore();
  }
}
