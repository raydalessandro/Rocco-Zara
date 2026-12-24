// cartoni/cel/cast/mastino/set.ts — il Mastino sul set a 360 gradi (che cosa vuol dire ogni voce: set/corpo.ts).
import { type SulSet, palla } from "../../set/corpo";
import { ossaTozzo } from "../orso/corpo";
import { type PosaMastino, corpoDi, razza } from ".";

export const set = {
  scala: 2.95,
  largo: 400,
  testa: { su: 560, testa: 300, avanti: 400 },
  catene: (posa) => ossaTozzo(corpoDi(posa as PosaMastino), razza(0)).map((L) => L.map((q) => palla(q, q[3]))),
} as const satisfies SulSet;
