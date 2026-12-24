import type { SulSet } from "../../../../../cartoni/cel/set/corpo";

export const set = {
  scala: 1,
  largo: 90,
  testa: { su: 90, testa: 180, avanti: 0 },
  catene: () => [[[0, -90, 0, 90]]],
} as const satisfies SulSet;
