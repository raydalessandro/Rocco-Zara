// cartoni/cel/cast/tasso/index.ts — il tasso impeccabile: troppo pulito, in un regno di cantieri.
//
// Comanda la scheda (saga/bible/comprimari/il-quinto-colonna.md, «Morfologia di reference»): spalle da
// scavatore, la maschera bianca e nera coi margini tracciati con la squadra, il pelo diviso bene; IL
// SEGNO è che non ha segni: mai calce, mai polvere. Il sorriso di cortesia a bocca chiusa, il capo
// inclinato quel filo in più. Gli occhi corrono alle uscite: `occhiAlleUscite(t, da)` in ./gesti.ts.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import type { PosaTozzo } from "../orso/posa";
import { tozzo } from "../orso/corpo";
import { razzaTasso } from "./razza";

export type PosaTasso = PosaTozzo;
export const LUI = razzaTasso({ pelo: "#77716c", schiena: "#5d5854", nero: "#1f1d1b", bianco: "#f1ede4", impeccabile: true, unghie: "#cfc6b4" });

export const pupazzo: Pupazzo<PosaTasso> = { id: "tasso", scala: 1.42, disegna: (pn: Penna, posto: Posto, posa: PosaTasso) => tozzo(pn, posto, { sorriso: 0.55, testaRoll: 0.09, ...posa }, LUI) };
