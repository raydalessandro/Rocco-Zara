// cartoni/cel/luoghi/soglia/comune/intreccio.ts — il nodo semplice, quello vero: un filo che passa sopra e
// sotto sé stesso tre volte. Dice dove passa la corda, un pezzo alla volta, da quello che sta sotto a quello sopra.

import { type P, clamp, lerp, liscio } from "../../../motore/numeri";

export interface Intreccio {
  x: number;
  y: number;
  /** quanto sono larghi gli occhi del nodo */
  k: number;
  /** quanto sono lunghi i due capi che escono */
  capi: number;
  /** 0 la corda è dritta, 1 il nodo è fatto */
  fatto?: number;
  /** la distanza tra un punto e l'altro */
  passo: number;
  /** quanto è schiacciato: 1 visto da sopra */
  schiaccia?: number;
}
/** I pezzi di corda, già in ordine: prima quelli che stanno sotto. */
export function intreccio({ x, y, k, capi, fatto = 1, passo, schiaccia = 1 }: Intreccio): P[][] {
  const f = liscio(clamp(fatto));
  // il trifoglio, aperto in basso: da lì escono i due capi
  const DA = 0.34;
  const A = Math.PI * 2 - 0.34;
  const giro = (t: number): P => [Math.sin(t) + 2 * Math.sin(2 * t), -(Math.cos(t) - 2 * Math.cos(2 * t)), Math.sin(3 * t)];
  const N = 240;
  const tutti: number[][] = [];
  const [p0, p1] = [giro(DA), giro(A)];
  const lungo = capi + 5 * k;
  for (let i = -40; i <= N + 40; i++) {
    const u = clamp(i / N);
    let q: P;
    if (i < 0) q = [lerp(p0[0], p0[0] + capi / k, -i / 40), p0[1] + Math.sin((-i / 40) * 2.4) * 0.5, 0];
    else if (i > N) q = [lerp(p1[0], p1[0] - capi / k, (i - N) / 40), p1[1] + Math.sin(((i - N) / 40) * 2.4) * 0.5, 0];
    else q = giro(lerp(DA, A, u));
    // la corda dritta: gli stessi punti, in fila
    const d = lerp(lungo, -lungo, (i + 40) / (N + 80));
    tutti.push([x + lerp(d, q[0] * k, f), y + lerp(Math.sin(d * 0.006) * 10, (q[1] - 0.4) * k, f) * schiaccia, q[2]]);
  }
  // un punto ogni `passo`
  const Q: number[][] = [tutti[0]];
  for (const p of tutti) if (Math.hypot(p[0] - Q[Q.length - 1][0], p[1] - Q[Q.length - 1][1]) >= passo) Q.push(p);
  const pezzi: { P: P[]; z: number }[] = [];
  let da = 0;
  for (let i = 1; i <= Q.length; i++)
    if (i === Q.length || Q[i][2] > 0 !== Q[i - 1][2] > 0) {
      const P = Q.slice(Math.max(0, da - 1), i + 1);
      if (P.length > 2) pezzi.push({ P, z: Q[Math.floor((da + i - 1) / 2)][2] });
      da = i;
    }
  return pezzi.sort((a, b) => a.z - b.z).map((p) => p.P);
}
