// cartoni/cel/motore/camera.ts — gli attrezzi della camera. Puri.

import type { Camera, Istante } from "./contratti";
import { lerp, liscio } from "./numeri";

/** [x, y, zoom] */
export type Punto = readonly [number, number, number];

/** Da un'inquadratura a un'altra (u 0…1). `morbida`: parte e arriva piano. */
export function camTra(a: Punto, b: Punto, u: number, morbida = false): Camera {
  const k = morbida ? liscio(u) : u;
  return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k) };
}

/** Una mossa di camera per ogni taglio della scena, nello stesso ordine. */
export const perTaglio = (i: Istante, mosse: readonly { da: Punto; a: Punto; morbida?: boolean }[]): Camera => {
  const m = mosse[Math.min(i.taglio.n, mosse.length - 1)];
  return camTra(m.da, m.a, i.taglio.u, m.morbida);
};

/** La camera a mano, appena: non è mai del tutto ferma. */
export const respiro = (c: Camera, mondo: number): Camera => ({
  ...c,
  x: c.x + Math.sin(mondo * 0.7) * 2.2,
  y: c.y + Math.sin(mondo * 0.9 + 1) * 1.8,
});

/** Il colpo: la camera trema dopo t0 e si calma (forza in px di schermo). */
export function scossa(c: Camera, t: number, t0: number, forza = 20, durata = 0.7): Camera {
  const s = t - t0;
  if (s <= 0 || s >= durata) return c;
  const f = Math.exp((-s * 4.2) / durata) * forza;
  return { ...c, x: c.x + (Math.sin(s * 53 + 1) * f * 0.6) / c.z, y: c.y + (Math.sin(s * 70) * f) / c.z };
}
