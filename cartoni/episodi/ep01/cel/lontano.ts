// s08 e s09 insieme: Rocco sul versante aperto, prima un masso tra i massi, poi da vicino. Va controvento, verso sinistra.
import { type Cammino, cammina } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { Attore } from "../../../cel/motore/contratti";
import { luogo } from "../../../cel/luoghi/soglia_aperto";

/** Il vento viene da davanti a lui e soffia verso destra. */
export const VENTO = { vento: 0.7, verso: 1 } as const;
/** Da dove guarda Zara: accanto alla roccia grande, di spalle a noi. */
export const VEDETTA = { x: 980, y: luogo.terra(980) + 30 } as const;

/** Rocco in cammino da `x`: `scala` 1 è da vicino, meno è lontano (e i passi si accorciano con lui). */
export function inCammino(t: number, c: Cammino, x: number, posa: PosaRocco, scala = 1): Attore & { posa: PosaRocco } {
  const k = cammina(t, c);
  const xx = x + k.dx * scala;
  return {
    chi: "rocco",
    x: xx,
    y: luogo.terra(xx) + k.dy * scala * 0.3,
    scala: scala * (scala < 1 ? 1 : k.scala),
    bordo: 0.95,
    posa: {
      ...posa,
      ...k.posa,
      testaPitch: (posa.testaPitch ?? 0) + (k.posa.testaPitch ?? 0),
      orecchie: [(posa.orecchie?.[0] ?? 0) + k.posa.orecchie![0], (posa.orecchie?.[1] ?? 0) + k.posa.orecchie![1]],
    },
  };
}
