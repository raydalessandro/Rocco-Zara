// Il comune attorno alla lastra grande (s19-s24): sempre gli stessi posti, così la terza fila è sempre la terza fila.
import { GIUNTE } from "../../../cel/cast/tasso/gesti";
import type { Attore, Istante } from "../../../cel/motore/contratti";
import { type Gente, uno } from "./comune";

export interface Cerchio {
  /** quanto ognuno si è voltato verso il tasso, 0…1: `n` è il posto */
  volta?: (n: number) => number;
  /** la testa di chi guarda, in più */
  posa?: (n: number) => object;
  tasso?: object;
  /** chi c'è: tutti, o senza la mezza parte di destra (dove passa l'orso) */
  senza?: readonly number[];
}
/** Il tasso sta in terza fila, a destra. */
export const TASSO = { x: 3620, y: 1125 } as const;
const POSTI: readonly { chi: Gente; seme: number; x: number; y: number; s: number }[] = [
  { chi: "stambecco", seme: 3, x: 1240, y: 1120, s: 0.72 },
  { chi: "camoscio", seme: 1, x: 1560, y: 1130, s: 0.74 },
  { chi: "camoscio", seme: 4, x: 3120, y: 1130, s: 0.74 },
  { chi: "stambecco", seme: 6, x: 3380, y: 1118, s: 0.72 },
  { chi: "capocava", seme: 1, x: 1390, y: 1185, s: 0.86 },
  { chi: "riccio", seme: 0, x: 1690, y: 1192, s: 0.9 },
  { chi: "riccio", seme: 4, x: 2960, y: 1192, s: 0.9 },
  { chi: "capocava", seme: 6, x: 3290, y: 1186, s: 0.86 },
];
export function attorno(i: Istante, { volta = () => 0, posa = () => ({}), tasso = {}, senza = [] }: Cerchio): Attore[] {
  const gente = POSTI.map((q, n) => {
    const verso = q.x < 2300 ? 1 : -1;
    const v = volta(n);
    const centro = verso * 0.75;
    const la = q.x < TASSO.x ? 1.15 : -1.1;
    return { n, a: uno(i, q.chi, q.seme, q.x, q.y, 0, 0, { yaw: verso * 0.6, testaYaw: centro + (la - centro) * v, testaPitch: q.chi === "riccio" ? -0.2 : 0, gx: verso * 0.3 * (1 - v) + 0.5 * v, ...posa(n) }, { scala: q.s }) };
  });
  const T = uno(i, "tasso", 1, TASSO.x, TASSO.y, 0, 0, { ritta: 1, yaw: -0.6, testaYaw: -0.7, mani: GIUNTE, sorriso: 0.4, ...tasso }, { scala: 0.86 });
  return [...gente.slice(0, 4), { n: 99, a: T }, ...gente.slice(4)].filter((q) => !senza.includes(q.n)).map((q) => q.a);
}
