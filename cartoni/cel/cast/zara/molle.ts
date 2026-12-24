// Le parti molli di Zara: la coda, dall'attacco alla punta. Puro.
import type { Molle } from "../../motore/contratti";
import { vista } from "../../attrezzi/corpo/pelle";
import type { PosaZara } from "./posa";
import { scheletro } from "./scheletro";

export const molle: Molle<PosaZara> = ({ x, y, s, t }, posa) => {
  const V = vista(x, y, s, posa.yaw ?? 0.62, posa.occhio);
  return scheletro({ ...posa, tira: undefined }, t).coda.map((q) => V.pro(q).slice(0, 2));
};
