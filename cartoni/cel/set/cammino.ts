// cartoni/cel/set/cammino.ts — andare da un posto a un altro del set: la strada, e le zampe piantate nel mondo. Puro.
//
// Chi cammina segue una curva a terra ed è sempre girato dove va. Il passo si conta sulla strada fatta, e ogni zampa
// resta nel punto del mondo in cui si è posata finché non si stacca: anche in curva, e mentre la camera gira.

import { type P, TAU, clamp, lerp, liscio } from "../motore/numeri";

export interface Dove {
  x: number;
  z: number;
  yaw: number;
}
export interface Strada {
  lunga: number;
  /** dove si è dopo `s` pixel di strada; prima dell'inizio e dopo la fine si va dritti */
  a(s: number): Dove;
}

/** La curva che passa per i punti [x, z], misurata: `a(s)` avanza sempre della stessa strada vera. */
export function strada(punti: readonly P[]): Strada {
  const n = punti.length;
  const g = (i: number) => (i < 0 ? [2 * punti[0][0] - punti[1][0], 2 * punti[0][1] - punti[1][1]] : i >= n ? [2 * punti[n - 1][0] - punti[n - 2][0], 2 * punti[n - 1][1] - punti[n - 2][1]] : punti[i]);
  const su = (t: number) => {
    const i = Math.min(n - 2, Math.floor(t));
    const u = t - i;
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    return [0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u));
  };
  const N = (n - 1) * 80;
  const Q = Array.from({ length: N + 1 }, (_, k) => su((k / N) * (n - 1)));
  const S = [0];
  for (let k = 1; k <= N; k++) S.push(S[k - 1] + Math.hypot(Q[k][0] - Q[k - 1][0], Q[k][1] - Q[k - 1][1]));
  const lunga = S[N];
  const punto = (s: number): number[] => {
    if (s <= 0 || s >= lunga) {
      const [p, q, via] = s <= 0 ? [Q[0], Q[1], s] : [Q[N], Q[N - 1], lunga - s];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return [p[0] + ((q[0] - p[0]) / l) * via, p[1] + ((q[1] - p[1]) / l) * via];
    }
    let [a, b] = [0, N];
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (S[m] <= s) a = m;
      else b = m;
    }
    const u = (s - S[a]) / (S[b] - S[a] || 1);
    return [lerp(Q[a][0], Q[b][0], u), lerp(Q[a][1], Q[b][1], u)];
  };
  return {
    lunga,
    a(s) {
      const [x, z] = punto(s);
      const [p, q] = [punto(s - 12), punto(s + 12)];
      return { x, z, yaw: Math.atan2(q[0] - p[0], q[1] - p[1]) };
    },
  };
}

/** Come cammina un corpo, in unità sue: quanto avanza in un ciclo, quanto del ciclo una zampa sta a terra, e per ognuna quando tocca e dove sta da ferma [lato, avanti]. */
export interface Andatura {
  falcata: number;
  appoggio: number;
  zampe: Record<string, { tocca: number; ferma: readonly [number, number] }>;
}
/** Le andature dei protagonisti, lette dai loro scheletri. */
export const ANDATURE = {
  rocco: {
    falcata: 146 / 0.78,
    appoggio: 0.78,
    zampe: { ds: { tocca: 0, ferma: [66, -156] }, as: { tocca: 0.25, ferma: [68, 62] }, dd: { tocca: 0.5, ferma: [-66, -156] }, ad: { tocca: 0.75, ferma: [-68, 62] } },
  },
  zara: {
    falcata: 85 / 0.62,
    appoggio: 0.62,
    zampe: { dd: { tocca: 0, ferma: [-20.8, -86] }, ad: { tocca: 0.25, ferma: [-18.4, 60] }, ds: { tocca: 0.5, ferma: [20.8, -86] }, as: { tocca: 0.75, ferma: [18.4, 60] } },
  },
} as const satisfies Record<string, Andatura>;

/** La fase del passo (radianti) dopo `s` pixel di strada, per un corpo di scala `scala`. */
export const fase = (A: Andatura, s: number, scala: number): number => (s / (A.falcata * scala)) * TAU;

/**
 * Di quanto ogni zampa sta altrove rispetto a dove la mette il passo dritto: [lato, giù, avanti], in unità del corpo.
 * Per tutto l'appoggio la zampa sta nello stesso punto del mondo; in aria va dal vecchio al nuovo.
 * `quota` è il suolo: la forma è una sola e la tiene cartoni-peso (`docs/PESO.md`).
 */
export function piante(A: Andatura, via: Strada, s: number, scala: number, quota: (x: number, z: number) => number = () => 0): Record<string, [number, number, number]> {
  const F = A.falcata * scala;
  const qui = via.a(s);
  const base = quota(qui.x, qui.z);
  return Object.fromEntries(
    Object.entries(A.zampe).map(([nome, { tocca, ferma }]) => {
      const f = s / F - tocca;
      const ciclo = Math.floor(f);
      const u = f - ciclo;
      /** lo scarto della zampa piantata nel ciclo `n`, vista dal corpo com'è adesso, se il corpo fosse a `ora` */
      const scarto = (n: number, ora: number): [number, number, number] => {
        const mezzo = (n + tocca + A.appoggio / 2) * F;
        const m = via.a(mezzo);
        const [cm, sm] = [Math.cos(m.yaw), Math.sin(m.yaw)];
        const [l, a] = [ferma[0] * scala, ferma[1] * scala];
        const W = [m.x + l * cm + a * sm, m.z - l * sm + a * cm];
        const p = via.a(ora);
        const [c, k] = [Math.cos(p.yaw), Math.sin(p.yaw)];
        const [dx, dz] = [W[0] - p.x, W[1] - p.z];
        return [(dx * c - dz * k) / scala - ferma[0], -(quota(W[0], W[1]) - base) / scala, (dx * k + dz * c) / scala - ferma[1] - (mezzo - ora) / scala];
      };
      if (u < A.appoggio) return [nome, scarto(ciclo, s)];
      const w = liscio(clamp((u - A.appoggio) / (1 - A.appoggio)));
      const stacca = scarto(ciclo, (ciclo + tocca + A.appoggio) * F);
      const posa = scarto(ciclo + 1, (ciclo + 1 + tocca) * F);
      return [nome, stacca.map((v, j) => lerp(v, posa[j], w)) as [number, number, number]];
    }),
  );
}
