// Dove tocca terra: serve al peso (docs/PESO.md). Puro.
import type { Appoggi } from "../../motore/contratti";
import { appoggiZoccoli } from "../montanaro/corpo";
import { type PosaMercante, LUI } from "./index";

export const appoggi: Appoggi<PosaMercante> = (posto, posa) => appoggiZoccoli(posto, posa, LUI(posa, posto.t));
