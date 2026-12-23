// Dove tocca terra: serve al peso (docs/PESO.md). Puro.
import type { Appoggi } from "../../motore/contratti";
import { appoggiZoccoli } from "../montanaro/corpo";
import { type PosaStambecco, razza } from "./index";

export const appoggi: Appoggi<PosaStambecco> = (posto, posa) => appoggiZoccoli(posto, posa, razza(posa.seme ?? 1));
