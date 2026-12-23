// cartoni/cel/cast/lontra/attacchi.ts — come un arto nasce dal tronco. Vale per ogni corpo, anche i prossimi.
//
// Il difetto da non rifare: un braccio disegnato tutto intero sopra il petto. La spalla lontana sta
// DIETRO il corpo, e se la si disegna davanti si vede un salsicciotto col capo tondo, appoggiato lì.
// La regola (docs/CEL.md, «Come nasce un arto»):
//   1. la spalla è una massa del tronco: sta nella sua sagoma, col colore del pelo, e la macchia
//      chiara del petto le gira attorno;
//   2. l'arto si disegna due volte: intero sotto il tronco, e sopra solo da dove esce dal corpo;
//   3. dove la spalla è dalla nostra parte, nasce senza cucitura (`pezzoNascente`).
import type { Penna } from "../../motore/contratti";
import { Forma, type Pezzo, pezzo } from "../../motore/inchiostro";
import { type P, clamp, lerp } from "../../motore/numeri";
import { type Vista, pezzoNascente } from "../zara/pelle";

/** Quanto sporge dal tronco una sfera dell'arto: 0 è dentro o dietro, 1 è tutta fuori. `sopra`: ha il tronco sotto di sé. */
function sporge(V: Vista, tronco: readonly (readonly number[])[], q: P): { e: number; sopra: boolean } {
  const [x, y, z, k] = V.pro(q);
  let pelle = -Infinity;
  for (const [a, b, c, r] of tronco) {
    const d2 = r * r - (x - a) ** 2 - (y - b) ** 2;
    if (d2 > 0) pelle = Math.max(pelle, c + Math.sqrt(d2));
  }
  return { e: clamp((z + q[3] * k - pelle) / (q[3] * k)), sopra: pelle > -Infinity };
}

const aSchermo = (V: Vista, tronco: readonly P[]) => tronco.map((q) => {
  const [x, y, z, k] = V.pro(q);
  return [x, y, z, q[3] * k];
});
/**
 * La spalla a schermo [x, y, r], quanto se ne vede: da ricolorare col pelo sopra la macchia del petto,
 * per chi non ha spalle nella sagoma. Così l'arto affiora da un colore uguale al suo, senza sbavare.
 */
export function spallaInVista(V: Vista, tronco: readonly P[], q: P): number[] {
  const p = V.pro(q);
  return [p[0], p[1], q[3] * p[3] * clamp(sporge(V, aSchermo(V, tronco), q).e * 3)];
}

export interface Attacco {
  /** l'arto intero, da disegnare SOTTO il tronco */
  sotto: Forma;
  /** quello che esce dal corpo, da disegnare SOPRA; null se non passa davanti */
  sopra: Forma | null;
  /** la spalla è dalla nostra parte: il pezzo di sopra affiora dalla pelle */
  nasce: boolean;
  da: number[];
  a: number[];
}

/**
 * `tronco`: le sfere del corpo, comprese spalle e anche. `arto`: le sfere fitte dalla spalla alla
 * mano (la spina di un `Tubo`). A chi chiama resta di aggiungere mano e dita alle due forme.
 */
export function attacca(V: Vista, tronco: readonly P[], arto: readonly P[]): Attacco {
  const T = aSchermo(V, tronco);
  const S = arto.map((q) => sporge(V, T, q));
  const sfere = arto.map((q) => {
    const p = V.pro(q);
    return [p[0], p[1], q[3] * p[3]];
  });
  const n = arto.length - 1;
  let i0 = n + 1;
  while (i0 > 0 && S[i0 - 1].e > 0.04) i0--;
  const passa = S.slice(i0).some((q) => q.sopra);
  const nasce = i0 === 0;
  // appena fuori dal corpo se ne vede poco: il capo è sottile, non una palla
  const fuori = sfere.slice(i0).map(([x, y, r], j) => [x, y, r * lerp(0.35, 1, Math.sqrt(S[i0 + j].e))]);
  const da = sfere[Math.min(n, i0)];
  const a = sfere[Math.min(n, i0 + Math.round(n * (nasce ? 0.5 : 0.22)))];
  return { sotto: new Forma().catena(sfere), sopra: passa && fuori.length > 1 ? new Forma().catena(fuori) : null, nasce, da, a };
}

/** Disegna il pezzo di sopra: affiora dalla pelle, o esce da dietro il fianco. */
export function esce(pn: Penna, A: Attacco, o: Pezzo): void {
  if (!A.sopra) return;
  if (!A.nasce) return pezzo(pn, A.sopra, { ...o, sfuma: [A.da[0], A.da[1], A.a[0], A.a[1]] });
  const [x, y, r] = A.da;
  const l = Math.hypot(A.a[0] - x, A.a[1] - y) || 1;
  // comincia un poco prima della spalla, dalla parte opposta alla mano
  pezzoNascente(pn, A.sopra, o, [x - ((A.a[0] - x) / l) * r * 0.6, y - ((A.a[1] - y) / l) * r * 0.6], A.a);
}
