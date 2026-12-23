// cartoni/cel/cast/biscia/index.ts — la biscia della Serpe (ep06): l'aria di chi non compra mai castagne.
// Verde oliva, il collare chiaro. `sacca: 1` la tiene in bocca; per scuoterla si muove `testaRoll`.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { type PosaSerpe, type Serpe, serpe } from "./corpo";

export type PosaBiscia = PosaSerpe;
const LEI: Serpe = { pelle: "#7d8661", ventre: "#d9d3ae", macchie: "#4b5239", testa: "#6f7956", collare: "#e6cf7a", orlo: "#d9d3ae", ink: "#23271a", iride: "#c08a34", iride2: "#5e3d12", fessura: false, grosso: 1, lunga: 1, larga: 0, zigzag: false };
export const pupazzo: Pupazzo<PosaBiscia> = { id: "biscia", scala: 1.2, disegna: (pn: Penna, posto: Posto, posa: PosaBiscia) => serpe(pn, posto, posa, LEI) };
