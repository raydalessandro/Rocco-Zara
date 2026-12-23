// Dove tocca terra: serve al peso (docs/PESO.md). Puro.
import type { Appoggi } from "../../motore/contratti";
import { appoggiSerpe } from "./corpo";
import { type PosaBiscia, LEI } from "./index";

export const appoggi: Appoggi<PosaBiscia> = (posto, posa) => appoggiSerpe(posto, posa, LEI);
