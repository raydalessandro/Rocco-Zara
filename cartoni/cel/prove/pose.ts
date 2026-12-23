// cartoni/cel/prove/pose.ts — passare da una posa all'altra, per le pagine di prova.
import type { PosaBase } from "../motore/contratti";
import { lerp, rampa } from "../motore/numeri";

/** I campi che a riposo non valgono zero. */
const RIPOSO: Record<string, number> = { pup: 0.5 };

/** Tra due pose, campo per campo; quelli che mancano stanno a riposo. */
export function tra<P extends PosaBase>(a: P, b: P, u: number): P {
  const { orecchie: oa = [0, 0], ...na } = a;
  const { orecchie: ob = [0, 0], ...nb } = b;
  const A = na as Record<string, number>;
  const B = nb as Record<string, number>;
  const campi = [...new Set([...Object.keys(A), ...Object.keys(B)])];
  return {
    ...Object.fromEntries(campi.map((k) => [k, lerp(A[k] ?? RIPOSO[k] ?? 0, B[k] ?? RIPOSO[k] ?? 0, u)])),
    orecchie: [lerp(oa[0], ob[0], u), lerp(oa[1], ob[1], u)],
  } as P;
}

/** Una posa ogni `ogni` secondi: ci si arriva in mezzo secondo e la si tiene. */
export function sfila<P extends PosaBase>(pose: readonly P[], t: number, ogni = 2): P {
  const n = Math.min(pose.length - 1, Math.floor(t / ogni));
  return tra(pose[Math.max(0, n - 1)], pose[n], rampa(t, n * ogni, n * ogni + 0.5));
}
