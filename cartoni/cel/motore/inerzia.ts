// cartoni/cel/motore/inerzia.ts — le parti molli (una coda) restano indietro quando il corpo cambia corsa, poi si assestano.
//
// Una molla smorzata è lineare: dov'è adesso è una media pesata di dove stava l'attacco poco fa. Qui non c'è niente
// da ricordare tra un fotogramma e l'altro: si guardano i fotogrammi di prima, dentro lo stesso taglio, e
// un secondo qualsiasi si gira da solo. Chi va dritto a velocità costante non tira niente: contano solo
// gli strappi, le frenate e le svolte.
//
// Puro: aggiunge `posa.tira`, che il pupazzo usa come sa (`cast/<id>/molle.ts` dice quali punti sono molli).

import type { Attore, Fotogramma, Molle, Regia } from "./contratti";
import { DISEGNI } from "./ripresa";

/** Chi ha parti molli, per nome, con la sua scala. */
export type Molli = Readonly<Record<string, { molle: Molle; scala: number } | undefined>>;

/** Quanto è svelta la molla (radianti al secondo) e quanto si smorza (1 = non rimbalza). */
const SVELTA = 9;
const SMORZA = 0.42;
/** Quanti disegni indietro si guarda: dopo, la molla ha dimenticato. */
export const MEMORIA = Math.round(1.4 * DISEGNI);

/** I pesi dei disegni passati, dal presente all'indietro. Sommano a 1, e un moto uniforme non lascia ritardo. */
export const PESI: readonly number[] = (() => {
  const [w, z] = [SVELTA, SMORZA];
  const wd = w * Math.sqrt(1 - z * z);
  const h = Array.from({ length: MEMORIA }, (_, m) => {
    const t = (m + 0.5) / DISEGNI;
    return Math.exp(-z * w * t) * (2 * z * w * Math.cos(wd * t) + ((w * w * (1 - 2 * z * z)) / wd) * Math.sin(wd * t));
  });
  // si ritocca con due pesi dolci perché le due somme tornino esatte
  const dolce = h.map((_, m) => Math.exp((-z * w * m) / DISEGNI));
  const somma = (f: (m: number) => number) => h.reduce((s, _, m) => s + f(m), 0);
  const [a0, a1] = [somma((m) => h[m]), somma((m) => h[m] * m)].map((v) => v / DISEGNI);
  const [d0, d1, d2] = [somma((m) => dolce[m]), somma((m) => dolce[m] * m), somma((m) => dolce[m] * m * m)];
  const det = d0 * d2 - d1 * d1;
  const [p, q] = [((1 - a0) * d2 + a1 * d1) / det, (-a1 * d0 - (1 - a0) * d1) / det];
  return h.map((v, m) => v / DISEGNI + dolce[m] * (p + q * m));
})();

type Punti = readonly (readonly number[])[];
/** Di quanto ogni punto resta indietro all'ultimo istante di `storia` (il più vecchio per primo). Prima, andava dritto. */
export function ritardo(storia: readonly Punti[]): [number, number][] {
  const n = storia.length - 1;
  return storia[n].map((ora, i) => {
    const asse = (j: 0 | 1) => {
      const vecchio = storia[0][i][j];
      const corsa = n > 0 ? storia[1][i][j] - vecchio : 0;
      return PESI.reduce((s, p, m) => s + p * (m <= n ? storia[n - m][i][j] : vecchio - corsa * (m - n)), 0) - ora[j];
    };
    return [asse(0), asse(1)];
  });
}

/** Il taglio di un istante: come in ripresa.ts. */
const taglioA = (regia: Pick<Regia, "tagli">, t: number): number => {
  const n = regia.tagli.findIndex((x) => t < x.fino - 1e-6);
  return n < 0 ? regia.tagli.length - 1 : n;
};

/** I fotogrammi (contigui) con le parti molli. Per girarne solo un pezzo servono anche i `MEMORIA` di prima. */
export function conInerzia(ff: readonly Fotogramma[], regia: Pick<Regia, "tagli">, M: Molli): Fotogramma[] {
  /** la storia di ogni figura nel suo taglio; chi esce in dissolvenza continua la sua */
  const storie = new Map<string, { k: number; punti: Punti[] }>();
  const con = (f: Fotogramma, n: number, k: number): Fotogramma => {
    const quanti = new Map<string, number>();
    const attori = f.attori.map((a): Attore => {
      const m = M[a.chi];
      if (!m) return a;
      const c = quanti.get(a.chi) ?? 0;
      quanti.set(a.chi, c + 1);
      const s = m.scala * (a.scala ?? 1);
      const id = `${n}/${a.chi}/${c}`;
      const prima = storie.get(id);
      const punti = [...(prima && prima.k === k - 1 ? prima.punti : []), m.molle({ x: a.x, y: a.y, s, t: f.q }, a.posa)].slice(-MEMORIA);
      storie.set(id, { k, punti });
      return { ...a, posa: { ...a.posa, tira: ritardo(punti).map(([x, y]) => [x / s, y / s]) } };
    });
    return { ...f, attori };
  };
  return ff.map((f, k) => {
    const n = taglioA(regia, f.t);
    const g = con(f, n, k);
    return f.uscente ? { ...g, uscente: { ...f.uscente, quadro: con(f.uscente.quadro, n - 1, k) } } : g;
  });
}
