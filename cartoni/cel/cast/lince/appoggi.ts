// Dove tocca terra una lince: le ossa sono di Zara, le misure quelle di lince/corpo.ts. Puro.
import type { Appoggi } from "../../motore/contratti";
import { clamp } from "../../motore/numeri";
import { vista } from "../../attrezzi/corpo/pelle";
import { scheletro } from "../zara/scheletro";
import type { PosaLince } from "./posa";

const STACCO = 14;

export const appoggi: Appoggi<PosaLince> = ({ x, y, s, t }, posa) => {
  const V = vista(x, y, s, posa.yaw ?? 0.62);
  const basso = 1 - 0.16 * (posa.piccola ?? 0);
  return scheletro({ ...posa, involto: 0 }, t).zampe.map((z) => {
    const p = z.giunti[3];
    const r = p[3] * 1.42 * (posa.piccola ? 1.06 : 1);
    const q = V.pro([p[0] * (z.davanti ? 1.2 : 1.1), 0, (p[2] + z.avanti[2] * 6) * 0.93]);
    // lo zampone poggia, non affonda: la sua suola è 6 più su
    const alta = -(p[1] + 17) * basso;
    return { zampa: `${z.davanti ? "a" : "d"}${z.d > 0 ? "s" : "d"}`, x: q[0], y: q[1], r: r * 1.1 * q[3], carico: clamp(1 - Math.max(0, alta - 2) / STACCO), alta: alta * q[3] };
  });
};
