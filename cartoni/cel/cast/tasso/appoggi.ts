// Dove tocca terra: serve al peso (docs/PESO.md). Puro.
import type { Appoggi } from "../../motore/contratti";
import { appoggiTozzo } from "../orso/corpo";
import { type PosaTasso, LUI } from "./index";

export const appoggi: Appoggi<PosaTasso> = (posto, posa) => appoggiTozzo(posto, posa, LUI);
