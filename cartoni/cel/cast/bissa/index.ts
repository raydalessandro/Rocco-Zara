// cartoni/cel/cast/bissa/index.ts — Bissa, la vipera giovane: bronzo lucido di muta nuova, losanghe ben stampate.
//
// Comanda la scheda (saga/bible/comprimari/bissa.md, «Morfologia di reference»): testa a triangolo, occhi ambra
// chiara a fessura, svelti; si alza più del necessario quando parla ai sottoposti. IL SEGNO è il guizzo: la
// testa parte sempre prima del corpo. Per la regia: `testaYaw` in anticipo di un paio di decimi su `yaw`.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { type PosaSerpe, type Serpe, serpe } from "../biscia/corpo";

export type PosaBissa = PosaSerpe;
export const LEI: Serpe = { pelle: "#8c6d42", ventre: "#eadcba", macchie: "#3c2f22", testa: "#7a5f3a", orlo: "#eadcba", ink: "#221910", iride: "#e6b54a", iride2: "#8a5a18", fessura: true, grosso: 1.12, lunga: 1.12, larga: 1, zigzag: true, lucida: true };
export const pupazzo: Pupazzo<PosaBissa> = { id: "bissa", scala: 1.55, disegna: (pn: Penna, p: Posto, posa: PosaBissa) => serpe(pn, p, { alzata: 0.85, sorriso: -0.05, ...posa }, LEI) };
