// Dove tocca terra: serve al peso (docs/PESO.md). Puro.
import type { Appoggi } from "../../motore/contratti";
import { appoggiSerpe } from "../biscia/corpo";
import { type PosaBissa, LEI } from "./index";

export const appoggi: Appoggi<PosaBissa> = (posto, posa) => appoggiSerpe(posto, { alzata: 0.85, ...posa }, LEI);
