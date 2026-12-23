// Dove tocca terra: serve al peso (docs/PESO.md). Puro.
import type { Appoggi } from "../../motore/contratti";
import { lerp } from "../../motore/numeri";
import { appoggiZoccoli } from "../montanaro/corpo";
import { type PosaGiurato, razza } from "./index";

export const appoggi: Appoggi<PosaGiurato> = (posto, posa) => appoggiZoccoli({ ...posto, s: posto.s * lerp(1, 1.2 / 1.46, posa.giovane ?? 0) }, posa, razza(posa));
