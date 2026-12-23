// Dove tocca terra: serve al peso (docs/PESO.md). Puro.
import type { Appoggi } from "../../motore/contratti";
import { appoggiTozzo } from "../orso/corpo";
import { type PosaMastino, razza } from "./index";

export const appoggi: Appoggi<PosaMastino> = (posto, posa) => appoggiTozzo({ ...posto, s: posto.s * (posa.seme ? 0.72 : 1) }, { ritta: 0, ...posa }, razza(posa.seme ?? 0));
