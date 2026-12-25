// cartoni/cel/solido/luci.ts — le ore del giorno, pronte da usare. Solo dati.

import type { Ora } from "./quadro";
import { unita } from "./vet";

/** La luce calma dei fogli di riferimento: chiara, dall'alto a sinistra, su carta. */
export const FOGLIO: Ora = {
  sole: unita([-0.45, 0.75, 0.75]),
  luce: [1.05, 1.02, 0.97],
  ombra: [0.86, 0.79, 0.73],
  terra: [0.76, 0.66, 0.57],
  cielo: { alto: [0.95, 0.89, 0.74], basso: [0.96, 0.9, 0.75], nuvole: [1, 1, 1], quante: 0 },
  aria: { colore: [0.96, 0.9, 0.75], metri: 1e7 },
  alone: 0,
};
