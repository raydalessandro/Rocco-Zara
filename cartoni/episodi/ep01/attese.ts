// cartoni/episodi/ep01/attese.ts — il respiro all'ingresso delle scene che cambiano luogo, ora o luce.
//
// La regola (Ray, 23/12/2026): quando cambia la scena il passaggio è lento e sfumato.
// La dissolvenza sta dentro la scena che entra, e la voce aspetta che sia finita: qui
// c'è quanti secondi aspetta ogni scena. Li leggono il copione (voci, suoni, titoli) e
// la regia (gesti e tagli), così i due non si spostano mai l'uno senza l'altro.

import type { Istante, Regia } from "../../cel/motore/contratti";
import type { Inquadratura } from "../../motore/montaggio";

export const ATTESA: Readonly<Record<string, number>> = {
  s02: 1.2,
  s03: 0.9,
  s04: 1,
  s05: 1.2,
  s07: 1,
  s08: 1.2,
  s10: 1.2,
  s11: 0.5,
  s15a: 1.2,
  s16: 1.5,
  s17: 1.5,
  s18: 1.6,
  s20: 0.2,
  s21: 1.4,
  s23: 1.4,
  s25: 1.4,
};

type Resto = Parameters<NonNullable<Inquadratura["disegna"]>> extends [number, ...infer R] ? R : never;

/** Un'inquadratura del copione con la sua attesa in testa: tutto quello che ha un tempo arriva dopo. */
export function conAttesa(q: Inquadratura): Inquadratura {
  const d = ATTESA[q.id];
  if (!d) return q;
  const sposta = <T extends { da: number; a: number }>(x: T): T => ({ ...x, da: x.da + d, a: x.a + d });
  return {
    ...q,
    durata: q.durata + d,
    didascalie: q.didascalie?.map(sposta),
    titoli: q.titoli?.map(sposta),
    suoni: q.suoni?.map((s) => {
      // chi arriva già camminando si sente da subito: i passi si allungano all'indietro, a tempo
      if (s.t > 0.3 || !s.durata || !s.ritmo) return { ...s, t: s.t + d };
      const prima = Math.floor((s.t + d) * s.ritmo + 1e-6) / s.ritmo;
      return { ...s, t: s.t + d - prima, durata: s.durata + prima };
    }),
    ...(q.disegna ? { disegna: (t: number, ...resto: Resto) => q.disegna!(t - d, ...resto) } : {}),
  };
}

/** La stessa attesa per la regia: i suoi secondi partono dopo, e prima il gesto è quello d'inizio (o la camminata che arriva). */
export function dopoAttesa(id: string, r: Regia): Regia {
  const d = ATTESA[id];
  if (!d) throw new Error(`${id}: nessuna attesa in attese.ts`);
  const suo = (i: Istante): Istante => ({
    ...i,
    t: i.t - d,
    q: i.q - d,
    durata: i.durata - d,
    taglio: { ...i.taglio, da: i.taglio.n ? i.taglio.da - d : 0, a: i.taglio.a - d },
    battute: i.battute.map((b) => ({ ...b, da: b.da - d, a: b.a - d })),
  });
  const con = <T>(f: ((i: Istante) => T) | undefined) => f && ((i: Istante): T => f(suo(i)));
  return {
    ...r,
    ...(r.mondoDa === undefined ? {} : { mondoDa: r.mondoDa - d }),
    tagli: r.tagli.map((x) => ({ ...x, fino: x.fino + d })),
    camera: con(r.camera)!,
    luce: con(r.luce)!,
    attori: con(r.attori)!,
    cose: con(r.cose),
    ombre: con(r.ombre),
    velo: con(r.velo),
    nuvole: con(r.nuvole),
    meteo: con(r.meteo),
  };
}
