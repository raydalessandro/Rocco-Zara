// Dove Rocco tocca terra: le quattro zampe, e la pancia o il sedere quando si siede. Puro.
import type { Appoggi, Appoggio } from "../../motore/contratti";
import { clamp } from "../../motore/numeri";
import type { PosaRocco } from "./posa";
import { scheletro } from "./scheletro";

/** A quanta altezza da terra una zampa non regge più niente (unità di Rocco). */
const STACCO = 26;

export const appoggi: Appoggi<PosaRocco> = (posto, posa) => {
  const S = scheletro(posto, posa);
  const suolo = (z: number) => -Math.tan(posa.salita ?? 0) * z;
  const out: Appoggio[] = S.ossa.map((o) => {
    const piegata = o.davanti ? Math.max(posa.ginocchio ?? 0, posa.sdraiato ?? 0) : 0;
    const p = piegata > 0.5 ? o.caviglia : o.piede([0, 0, 14]);
    const vera = piegata > 0.5 ? 0 : suolo(p[2]) - p[1] - 4;
    const alta = Math.max(0, vera);
    const q = S.terra.pro([p[0], suolo(p[2]), p[2]]);
    return { zampa: o.zampa, x: q[0], y: q[1], r: 60 * q[3], carico: clamp(1 - alta / STACCO), alta: vera * q[3] };
  });
  const giu = Math.max(posa.siede ?? 0, posa.sdraiato ?? 0);
  if (giu > 0.05) {
    const z = (posa.sdraiato ?? 0) > 0.5 ? -40 : -130;
    const q = S.terra.pro([0, suolo(z), z]);
    out.push({ x: q[0], y: q[1], r: ((posa.sdraiato ?? 0) > 0.5 ? 170 : 125) * q[3], carico: giu });
  }
  return out;
};
