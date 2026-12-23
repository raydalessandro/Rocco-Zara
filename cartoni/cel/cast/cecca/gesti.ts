// cartoni/cel/cast/cecca/gesti.ts — come si muove Cècca. Funzioni pure del tempo, per chi fa la regia.
//
// Un uccello non gira la testa piano: scatta, si ferma, guarda; poi scatta di nuovo.
// Tutto il suo carattere sta lì (scheda: «lo scatto della testa verso ogni riflesso»).

import { clamp, lerp, liscio, rampa, scatto } from "../../motore/numeri";
import { DISEGNI } from "../../motore/ripresa";
import { battito } from "./ali";
import type { PosaCecca } from "./posa";

type Numeri = { [K in keyof PosaCecca as PosaCecca[K] extends number | undefined ? K : never]?: number };

/** La testa (o quello che si vuole) a scatti: a ogni tappa ci arriva in un attimo, passa di poco oltre e si ferma. */
export function aScatti(t: number, tappe: readonly (readonly [number, Numeri])[]): Numeri {
  let n = 0;
  while (n + 1 < tappe.length && t >= tappe[n + 1][0]) n++;
  const ora = tappe[n];
  const prima = n > 0 ? tappe[n - 1][1] : ora[1];
  const u = n > 0 ? scatto(t + 1 / DISEGNI, ora[0], 0.42) : 1;
  const out: Record<string, number> = {};
  const A = prima as Record<string, number>;
  const B = ora[1] as Record<string, number>;
  const riposo = (k: string) => (k === "pup" ? 0.62 : 0);
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) out[k] = lerp(A[k] ?? riposo(k), B[k] ?? riposo(k), u);
  return out as Numeri;
}

/** Un saltello, u 0…1: carica, stacco, arrivo. `aria` è quanto è alta da terra (0…1), `strada` quanta ne ha fatta. */
export function saltello(u: number): { strada: number; aria: number; posa: Numeri } {
  const volo = clamp((u - 0.28) / 0.5);
  const giu = rampa(u, 0, 0.24) * (1 - rampa(u, 0.28, 0.38)) + rampa(u, 0.74, 0.84) * (1 - rampa(u, 0.86, 1)) * 0.8;
  const aria = Math.sin(volo * Math.PI);
  return { strada: volo, aria, posa: { giu, busto: 0.38 + giu * 0.15, raccolte: aria * 0.45, ali: aria * 0.34, colpo: 0.35, coda: 0.55 + aria * 0.35 } };
}

/** Il volo basso: quattro battute svelte e una planata. `t` in secondi. `dy` è il su e giù del corpo. */
export function volo(t: number, ritmo = 3): { dy: number; posa: Numeri } {
  const giro = t * ritmo;
  const n = giro % 6;
  const plana = rampa(n, 4, 4.4) * (1 - rampa(n, 5.6, 6));
  const b = battito(giro);
  const colpo = lerp(b, 0.22, plana);
  return { dy: b * 7 * (1 - plana) + plana * 6, posa: { busto: 1, ali: 1, colpo, raccolte: 1, coda: 0.04 + 0.05 * plana, ventaglio: 0.25 + 0.4 * plana } };
}

/** Lo stacco da un posatoio o da terra, u 0…1: si carica, apre le ali, si distende. */
export function stacco(u: number): Numeri {
  const carica = rampa(u, 0, 0.35) * (1 - rampa(u, 0.42, 0.6));
  const v = rampa(u, 0.42, 0.95);
  return { giu: carica, busto: lerp(0.3 + 0.35 * carica, 1, v), ali: rampa(u, 0.34, 0.6), colpo: u < 0.62 ? 0.95 : lerp(0.95, -0.9, liscio((u - 0.62) / 0.38)), raccolte: v, coda: 0.45 * (1 - v), ventaglio: 0.6 };
}

/** L'arrivo, u 0…1: frena con le ali larghe e la coda aperta, poi si ricompone. */
export function atterra(u: number): Numeri {
  const f = 1 - rampa(u, 0.55, 0.85);
  return { busto: lerp(1, 0.25, rampa(u, 0, 0.45)), ali: f, colpo: lerp(0.3, 0.85, rampa(u, 0, 0.5)), raccolte: 1 - rampa(u, 0.1, 0.5), ventaglio: f, coda: lerp(0.1, 0.5, u), giu: rampa(u, 0.5, 0.66) * (1 - rampa(u, 0.72, 1)) * 0.8 };
}
