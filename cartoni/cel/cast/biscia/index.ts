// cartoni/cel/cast/biscia/index.ts — la biscia della Serpe (ep06): l'aria di chi non compra mai castagne.
// Verde oliva, il collare chiaro. `corte` 1, 2, 3… sono quelle della loggia di Anguicorte, ferme come gioielli. `sacca: 1` la tiene in bocca; per scuoterla si muove `testaRoll`.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { type PosaSerpe, type Serpe, serpe } from "./corpo";

export interface PosaBiscia extends PosaSerpe {
  corte?: number;
}
const CORTE: readonly Partial<Serpe>[] = [
  { pelle: "#4f7f78", testa: "#467069", macchie: "#274842", collare: "#e8d58c" },
  { pelle: "#9a5a4a", testa: "#874c3e", macchie: "#55291f", collare: "#f0dcb0" },
  { pelle: "#b59a52", testa: "#a38a46", macchie: "#6b5524", collare: "#f4ecd0" },
  { pelle: "#5d6590", testa: "#515980", macchie: "#31385c", collare: "#e0dcc8" },
];
export const LEI: Serpe = { pelle: "#7d8661", ventre: "#d9d3ae", macchie: "#4b5239", testa: "#6f7956", collare: "#e6cf7a", orlo: "#d9d3ae", ink: "#23271a", iride: "#c08a34", iride2: "#5e3d12", fessura: false, grosso: 1, lunga: 1, larga: 0, zigzag: false };
export const pupazzo: Pupazzo<PosaBiscia> = { id: "biscia", scala: 1.2, disegna: (pn: Penna, posto: Posto, posa: PosaBiscia) => serpe(pn, posto, posa, posa.corte ? { ...LEI, ...CORTE[(posa.corte - 1) % CORTE.length], lucida: true } : LEI) };
