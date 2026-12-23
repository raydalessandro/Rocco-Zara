// Dove tocca terra: serve al peso (docs/PESO.md). Puro.
import type { Appoggi } from "../../motore/contratti";
import { appoggiTozzo } from "../orso/corpo";
import { type PosaRiccio, razza } from "./index";

export const appoggi: Appoggi<PosaRiccio> = (posto, posa) => appoggiTozzo(posto, posa, razza(posa));
