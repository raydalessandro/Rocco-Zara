// Dove tocca terra: serve al peso (docs/PESO.md). Puro.
import type { Appoggi } from "../../motore/contratti";
import { appoggiZoccoli } from "../montanaro/corpo";
import { type PosaBufalo, pupazzo, razza } from "./index";

export const appoggi: Appoggi<PosaBufalo> = (posto, posa) => {
  const K = razza(posa);
  return appoggiZoccoli({ ...posto, s: (posto.s * K.scala) / pupazzo.scala }, posa, K);
};
