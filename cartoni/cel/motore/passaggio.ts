// cartoni/cel/motore/passaggio.ts — girando, niente appare e niente sparisce di colpo.
//
// Un segno sulla pelle si assottiglia mentre gira via (`affiora`); un pezzo che passa da dietro a davanti lo fa un
// poco per volta (`passa`): per qualche grado c'è in tutti e due i posti, e quello davanti affiora.

import type { Occhio, Penna } from "./contratti";
import { contesto, tela } from "./inchiostro";
import { type P, type Terna, clamp, liscio, terna } from "./numeri";

/** Quanto è affiorato: 0 finché `v` non supera `da`, 1 da `a` in poi. */
export const affiora = (v: number, da: number, a: number): number => liscio(clamp((v - da) / (a - da)));

/**
 * Lo stesso, per un pezzo che cambia posto (dietro o davanti). Con la camera del set passa un poco per volta;
 * nelle scene di sempre, dove una figura resta ferma a un angolo, è netto alla sua `soglia`.
 */
export const cambio = (v: number, da: number, a: number, soglia: number, occhio?: Occhio): number => (occhio ? affiora(v, da, a) : v > soglia ? 1 : 0);

/** Dove si gira una direzione (già voltata con lo yaw) per guardarla da `occhio` e non dritto davanti, in un punto del corpo. */
export function daOcchio(o: Occhio | undefined, [x, y, z]: P = [0, 0, 0]): { yaw: number; gira(n: P): [number, number, number] } {
  if (!o) return { yaw: 0, gira: ([a, b, c]) => [a, b, c] };
  const yaw = -Math.atan2(o.lato - x, o.lontana - z);
  const su = -Math.atan2(o.alto + y, o.lontana - z);
  const [cy, sy, cs, ss] = [Math.cos(yaw), Math.sin(yaw), Math.cos(su), Math.sin(su)];
  return {
    yaw,
    gira([a, b, c]) {
      const c1 = -a * sy + c * cy;
      return [a * cy + c * sy, b * cs - c1 * ss, c1 * cs + b * ss];
    },
  };
}
/** Un punto (già voltato con lo yaw) visto da `occhio`: [x, y, ingrandimento], in unità del pupazzo. È la prospettiva vera del set. */
export const vistoDa = (o: Occhio, [x, y, z]: P): [number, number, number] => {
  const k = o.lontana / Math.max(o.lontana * 0.12, o.lontana - z);
  return [o.lato + (x - o.lato) * k, -o.alto + (y + o.alto) * k, k];
};

/**
 * Una testa vista dalla camera del set: si inclina attorno a dove guarda, e si vede da sopra o da sotto per davvero.
 * `posto` è dove poggia il corpo nel quadro, `centro` il centro della testa (già voltato con lo yaw), `scala` quanto è grande rispetto al corpo.
 */
export function ternaNelSet(o: Occhio, posto: { x: number; y: number; s: number }, centro: P, { yaw, pitch, roll }: { yaw: number; pitch: number; roll: number }, scala: number): Terna {
  const inclina = terna([0, 0, 0], { pitch, roll }).gira;
  const volta = terna([0, 0, 0], { yaw }).gira;
  const R = (p: P) => volta(inclina(p));
  const D = daOcchio(o, centro);
  const pro = (p: P) => {
    const q = R(p).map((v, j) => centro[j] + v * scala);
    const [a, b, k] = vistoDa(o, q);
    return [posto.x + a * posto.s, posto.y + b * posto.s, q[2] * posto.s, k * posto.s * scala];
  };
  return { pro, gira: (p) => D.gira(R(p)), s: pro([0, 0, 0])[3] };
}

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
