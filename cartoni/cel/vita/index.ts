// cartoni/cel/vita/index.ts — la vita di questa storia: chi abita dove (abitanti.ts) e com'è fatto (forme.ts).
//
//   export const regia: Regia = popola({ …la regia di prima… });
//   export const regia: Regia = popola(recita({ … }), { quanto: 0.5, emozione: "solitudine" });
//
// Come funziona è in popola.ts, che è del motore. Un altro film scrive i suoi abitanti e un file come questo.

import { DIMORE } from "./abitanti";
import { FORME, VOLI } from "./forme";
import { popolaCon } from "./popola";

export type { Vita } from "./popola";
export const popola = popolaCon({ dimore: DIMORE, forme: FORME, voli: VOLI });
