// I punti di Zara che le sonde tengono d'occhio: nuca, groppa, punta della coda, zampe. Puro.
import type { Punti } from "../../motore/contratti";
import { vista } from "../../attrezzi/corpo/pelle";
import type { PosaZara } from "./posa";
import { scheletro } from "./scheletro";

export const punti: Punti<PosaZara> = ({ x, y, s, t }, posa) => {
  const O = scheletro(posa, t);
  const V = vista(x, y, s, posa.yaw ?? 0.62, posa.occhio);
  const q = (p: readonly number[]): readonly [number, number] => {
    const [a, b] = V.pro([p[0], p[1], p[2]]);
    return [a, b];
  };
  return {
    corpo: { nuca: q(O.nuca), groppa: q(O.tronco[0]), coda: q(O.coda[O.coda.length - 1]) },
    zampe: Object.fromEntries(O.zampe.map((z) => [`${z.davanti ? "a" : "d"}${z.d > 0 ? "s" : "d"}`, q(z.giunti[3])])),
  };
};
