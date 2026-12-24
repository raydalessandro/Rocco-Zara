// cartoni/cel/cast/rocco/set.ts — Rocco sul set a 360 gradi (che cosa vuol dire ogni voce: set/corpo.ts).
import { type SulSet, palla } from "../../set/corpo";
import type { PosaRocco } from "./posa";
import { scheletro } from "./scheletro";

export const set = {
  scala: 1.65,
  largo: 350,
  testa: { su: 615, testa: 430, avanti: 215 },
  andatura: {
    falcata: 146 / 0.78,
    appoggio: 0.78,
    zampe: { ds: { tocca: 0, ferma: [66, -156] }, as: { tocca: 0.25, ferma: [68, 62] }, dd: { tocca: 0.5, ferma: [-66, -156] }, ad: { tocca: 0.75, ferma: [-68, 62] } },
  },
  catene(posa, t) {
    const S = scheletro({ x: 0, y: 0, s: 1, t }, posa as PosaRocco);
    const B = (y: number, z: number) => S.corpo.terra([0, y, z]);
    return [
      [palla(B(-250, -146), 118), palla(B(-236, -60), 128), palla(B(-248, 72), 116), palla(S.collo, 84), palla(S.cranio, 96)],
      [palla(S.cranio, 90), palla(S.testa.terra([0, 60, 110]), 52)],
      [palla(S.testa.terra([0, 30, 144]), 26), palla(S.testa.terra([27, -46, 169]), 5)],
      ...S.ossa.map((o) => [palla(o.spalla, 64), palla(o.ginocchio, 52), palla(o.caviglia, 47), palla(o.piede([0, -30, 14]), 56)]),
    ];
  },
} as const satisfies SulSet;
