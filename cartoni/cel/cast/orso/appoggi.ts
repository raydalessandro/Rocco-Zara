// Dove tocca terra: serve al peso (docs/PESO.md). Puro.
import type { Appoggi } from "../../motore/contratti";
import { appoggiTozzo } from "./corpo";
import { type PosaOrso, SALDO } from "./index";

export const appoggi: Appoggi<PosaOrso> = (posto, posa) => appoggiTozzo(posto, posa, SALDO);
