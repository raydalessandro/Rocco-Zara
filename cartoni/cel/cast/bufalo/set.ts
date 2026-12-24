// cartoni/cel/cast/bufalo/set.ts — il bufalo sul set a 360 gradi (che cosa vuol dire ogni voce: set/corpo.ts).
import { type SulSet, palla } from "../../set/corpo";
import { ossaZoccoli } from "../montanaro/corpo";
import { razza } from ".";

export const set = {
  scala: 3,
  largo: 380,
  testa: { su: 560, testa: 215, avanti: 330 },
  nero: [0.33, 0.28, 0.22],
  catene: (posa, t) => ossaZoccoli(posa, razza(posa), t).map((L) => L.map((q) => palla(q, q[3]))),
} as const satisfies SulSet;
