// Dove tocca terra: serve al peso (docs/PESO.md). Puro.
import type { Appoggi } from "../../motore/contratti";
import { appoggiZoccoli } from "../montanaro/corpo";
import { type PosaMulo, pupazzo, razza } from "./index";

export const appoggi: Appoggi<PosaMulo> = (posto, posa) => {
  const K = razza(posa.seme ?? 0);
  return appoggiZoccoli({ ...posto, s: (posto.s * K.scala) / pupazzo.scala }, posa, K);
};
