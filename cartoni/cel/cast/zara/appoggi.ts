// Dove Zara tocca terra: le quattro zampe, e quello del corpo e della coda che ci si posa. Puro.
import type { Appoggi } from "../../motore/contratti";
import { clamp } from "../../motore/numeri";
import { vista } from "../../attrezzi/corpo/pelle";
import type { PosaZara } from "./posa";
import { scheletro } from "./scheletro";

/** A quanta altezza da terra non regge più niente (unità di Zara). */
const STACCO = 14;

export const appoggi: Appoggi<PosaZara> = ({ x, y, s, t }, posa) => {
  const O = scheletro(posa, t);
  const V = vista(x, y, s, posa.yaw ?? 0.62, posa.occhio);
  /** una sfera del corpo: quanto manca perché tocchi */
  const tocca = ([a, b, c, r]: readonly number[], largo: number) => {
    const q = V.pro([a, 0, c]);
    return { x: q[0], y: q[1], r: r * largo * q[3], carico: clamp(1 - Math.max(0, -(b + r) - 2) / STACCO), alta: -(b + r) * q[3] };
  };
  return [
    ...O.zampe.map((z) => {
      const p = z.giunti[3];
      return { zampa: `${z.davanti ? "a" : "d"}${z.d > 0 ? "s" : "d"}`, ...tocca([p[0] + z.avanti[0] * 6, p[1], p[2] + z.avanti[2] * 6, p[3]], 1.45) };
    }),
    // sedere, pancia e coda si posano, non reggono: l'ombra è più leggera
    ...[...O.tronco.map((q) => tocca(q, 0.95)), ...O.coda.map((q) => tocca(q, 1.5))].map((q) => ({ ...q, carico: q.carico * 0.7 })).filter((q) => q.carico > 0.05),
  ];
};
