// Dove tocca terra: serve al peso (docs/PESO.md). Puro.
import type { Appoggi } from "../../motore/contratti";
import { appoggiSerpe } from "../biscia/corpo";
import { type PosaAspide, LUI } from "./index";

export const appoggi: Appoggi<PosaAspide> = (posto, posa) => appoggiSerpe(posto, { alzata: 0.45, coda: 1, ...posa }, LUI);
