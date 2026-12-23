// Dove tocca terra: serve al peso (docs/PESO.md). Puro.
import type { Appoggi } from "../../motore/contratti";
import { appoggiZoccoli } from "../montanaro/corpo";
import { type PosaZolla, LEI } from "./index";

export const appoggi: Appoggi<PosaZolla> = (posto, posa) => appoggiZoccoli(posto, posa, LEI);
