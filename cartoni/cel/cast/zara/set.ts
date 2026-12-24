// cartoni/cel/cast/zara/set.ts — Zara sul set a 360 gradi (che cosa vuol dire ogni voce: set/corpo.ts).
import { type SulSet, palla } from "../../set/corpo";
import type { PosaZara } from "./posa";
import { scheletro } from "./scheletro";

export const set = {
  scala: 1.5,
  largo: 235,
  testa: { su: 426, testa: 230, avanti: 20 },
  andatura: {
    falcata: 85 / 0.62,
    appoggio: 0.62,
    zampe: { dd: { tocca: 0, ferma: [-20.8, -86] }, ad: { tocca: 0.25, ferma: [-18.4, 60] }, ds: { tocca: 0.5, ferma: [20.8, -86] }, as: { tocca: 0.75, ferma: [18.4, 60] } },
  },
  catene(posa, t) {
    const S = scheletro(posa as PosaZara, t);
    const m = (q: readonly number[]) => palla(q, q[3]);
    const testa = palla([S.nuca[0], S.nuca[1] - 50, S.nuca[2] + 18], 76);
    return [[...S.tronco.map(m), testa], S.coda.map(m), ...S.zampe.map((z) => [...z.giunti.map(m), m(z.punta)])];
  },
} as const satisfies SulSet;
