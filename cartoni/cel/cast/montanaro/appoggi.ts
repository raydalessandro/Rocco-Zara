// Dove tocca terra: serve al peso (docs/PESO.md). Puro.
import type { Appoggi } from "../../motore/contratti";
import { appoggiZoccoli } from "./corpo";
import { type PosaMontanaro, STAMBECCO } from "./index";

export const appoggi: Appoggi<PosaMontanaro> = (posto, posa) => appoggiZoccoli(posto, posa, STAMBECCO);
