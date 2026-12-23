// Il segno di un esattore, tracciato scuro su un sacco o una cassa (ep11). (x, y) è il centro; alla scala 1 è largo
// circa 120. `fatto` 0…1 lo traccia, un tratto dopo l'altro. "piani" sono i due tratti del mulo: un basto di lato.
import type { Inserto, Penna } from "../motore/contratti";
import { tratto } from "../motore/inchiostro";
import { type P, clamp, curva, dado } from "../motore/numeri";

export interface DatiFirme {
  x: number;
  y: number;
  scala?: number;
  che: "becco" | "punte" | "spira" | "piani";
  fatto?: number;
}
const SEGNI: Record<DatiFirme["che"], readonly (readonly P[])[]> = {
  becco: [[[-48, -30], [-6, -30], [54, 4]], [[54, 4], [4, 10], [-46, 30]]],
  punte: [[[-50, 34], [-40, -34]], [[-2, 34], [2, -42]], [[46, 34], [42, -32]]],
  spira: [Array.from({ length: 15 }, (_, i): P => [Math.cos(i * 0.82 + 0.4) * (6 + i * 3.4), Math.sin(i * 0.82 + 0.4) * (6 + i * 3.1)])],
  piani: [[[-60, -18], [0, -21], [60, -17]], [[-58, 20], [2, 17], [61, 21]]],
};
/** Dov'è la punta adesso, a scala 1 e rispetto al centro: per tenerci lo stilo. */
export function puntaFirma(che: DatiFirme["che"], fatto: number): P {
  const S = SEGNI[che];
  const q = clamp(fatto) * S.length;
  const i = Math.min(S.length - 1, Math.floor(q));
  const Q = curva(S[i], 12);
  return Q[Math.round(clamp(q - i) * (Q.length - 1))];
}
function firme({ c }: Penna, { x, y, scala: s = 1, che, fatto = 1 }: DatiFirme): void {
  const S = SEGNI[che];
  S.forEach((T, i) => {
    const u = clamp(clamp(fatto) * S.length - i);
    if (u <= 0) return;
    const Q = curva(T, 12);
    const P = Q.slice(0, Math.max(2, Math.ceil(Q.length * u))).map((p): P => [x + p[0] * s, y + p[1] * s]);
    tratto(c, P.map((p): P => [p[0] + 2 * s, p[1] + 2.5 * s]), 15 * s, "rgba(255,240,206,.28)", [0.7, 0.7]);
    tratto(c, P, 14 * s, "rgba(40,28,24,.9)", [0.75, 0.5]);
    // la tela sotto si mangia un po' di segno
    const r = dado(90 + i);
    for (const p of P) if (r() < 0.3) tratto(c, [[p[0] - 4 * s, p[1] + (r() - 0.5) * 12 * s], [p[0] + 4 * s, p[1] + (r() - 0.5) * 12 * s]], 1.8 * s, "rgba(206,178,130,.55)");
  });
}
export const inserto: Inserto<DatiFirme> = { id: "firme", disegna: firme };
