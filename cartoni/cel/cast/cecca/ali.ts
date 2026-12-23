// cartoni/cel/cast/cecca/ali.ts — l'ala aperta di un uccello, penna per penna. La usa anche il martin pescatore.
//
// L'ala è un piano piegato in due (braccio e mano) che esce dalla spalla e ruota
// col battito. Le remiganti partono dal polso a ventaglio, le altre dal braccio.

import type { Penna } from "../../motore/contratti";
import { Forma, pezzo, tratto } from "../../motore/inchiostro";
import { type P, type Terna, lerp } from "../../motore/numeri";

export interface Ala {
  /** la spalla, nello spazio del corpo */
  spalla: P;
  /** 1 o −1: da che lato del corpo */
  d: number;
  /** 0 raccolta … 1 distesa */
  apre: number;
  /** −1 giù … 1 su */
  colpo: number;
  /** lunghezza del braccio, della mano (con le penne) e larghezza dell'ala */
  braccio: number;
  mano: number;
  corda: number;
  remiganti: number;
  colori: { base: string; penne: string; ink: string; /** il cuore chiaro delle remiganti */ specchio?: string; spalla?: string; filo: string };
  w: number;
  /** una remigante di un altro colore, contando dalla punta (0…): il segno di Artiglio */
  diversa?: { quale: number; colore: string };
}

/** Dal tempo al battito: giù svelta, su più lenta. `fase` in giri. */
export function battito(fase: number): number {
  const u = fase - Math.floor(fase);
  return u < 0.42 ? Math.cos((u / 0.42) * Math.PI) : -Math.cos(((u - 0.42) / 0.58) * Math.PI);
}

export function alaAperta(pn: Penna, T: Terna, o: Ala): void {
  const { d, apre, colpo, braccio, corda, mano, colori: C, w } = o;
  const a1 = colpo * 0.85 + 0.12;
  // la mano resta indietro: si piega in giù quando l'ala sale, in su quando scende
  const a2 = a1 + (colpo > 0 ? -0.35 : 0.3) * (1 - Math.abs(colpo)) - 0.12;
  const L = braccio * lerp(0.45, 1, apre);
  /** (s, q) nel piano dell'ala: s verso la punta, q all'indietro */
  const punto = (s: number, q: number): number[] => {
    const b = Math.min(s, L);
    const m = Math.max(0, s - L);
    return T.pro([
      o.spalla[0] + d * (b * Math.cos(a1) + m * Math.cos(a2)),
      o.spalla[1] - b * Math.sin(a1) - m * Math.sin(a2),
      o.spalla[2] + (b / L) * corda * 0.22 - q,
    ]);
  };
  const k = T.s;
  const cerchio = (s: number, q: number, r: number) => {
    const p = punto(s, q);
    return [p[0], p[1], r * k];
  };
  type Piuma = { a: P; m: P; z: P; r: number };
  const piume: Piuma[] = [];
  const n = o.remiganti;
  for (let i = 0; i < n; i++) {
    // dalla più interna (all'indietro) alla più esterna (verso la punta)
    const u = i / (n - 1);
    const an = lerp(1.42, 0.12, Math.pow(u, 0.9)) * lerp(1.12, 1, apre);
    const l = mano * lerp(0.72, 1, Math.sin(u * 2.3)) * lerp(0.7, 1, apre);
    const s0 = L + u * 6;
    piume.push({ a: [s0, 4], m: [s0 + Math.cos(an) * l * 0.55, 2 + Math.sin(an) * l * 0.55], z: [s0 + Math.cos(an) * l, 2 + Math.sin(an) * l], r: lerp(8.5, 6.2, u) });
  }
  const interne: Piuma[] = [];
  const ni = Math.max(4, Math.round(n * 0.75));
  for (let i = 0; i < ni; i++) {
    const s = lerp(0.06, 1, i / (ni - 1)) * L;
    const l = corda * lerp(0.92, 1, i / (ni - 1));
    interne.push({ a: [s, 0], m: [s + 2, l * 0.55], z: [s + 5, l], r: (L / ni) * 0.78 });
  }
  const grande = mano / 100;
  const disegna = (pp: Piuma[], base: string, cuore?: string) => {
    const F = new Forma();
    for (const p of pp) F.arto([cerchio(p.a[0], p.a[1], p.r * 0.6 * grande), cerchio(p.m[0], p.m[1], p.r * grande), cerchio(p.z[0], p.z[1], p.r * 0.55 * grande)], 4);
    pezzo(pn, F, {
      base,
      w,
      ink: C.ink,
      luce: [4 * k, -5 * k],
      forza: 0.8,
      deco: (c) => {
        for (const p of pp) {
          if (cuore)
            tratto(c, [punto(lerp(p.a[0], p.z[0], 0.2), lerp(p.a[1], p.z[1], 0.2)), punto(p.m[0], p.m[1]), punto(lerp(p.a[0], p.z[0], 0.88), lerp(p.a[1], p.z[1], 0.88))], p.r * 1.35 * k * grande, cuore, [0.3, 0.2]);
          tratto(c, [punto(p.a[0], p.a[1]), punto(p.m[0] - p.r * grande, p.m[1] + 1), punto(p.z[0] - p.r * 0.5 * grande, p.z[1])], w * 0.8, C.filo, [0.4, 0.2]);
        }
      },
    });
  };
  disegna(piume, C.base, C.specchio);
  if (o.diversa) disegna([piume[n - 1 - o.diversa.quale]], o.diversa.colore);
  disegna(interne, C.penne);
  // le copritrici: il bordo davanti, pieno
  const B = new Forma().arto([cerchio(-4, corda * 0.12, corda * 0.2), cerchio(L * 0.5, corda * 0.12, corda * 0.19), cerchio(L, corda * 0.1, corda * 0.15), cerchio(L + mano * 0.28, corda * 0.12, corda * 0.06)], 4);
  pezzo(pn, B, {
    base: C.base,
    w,
    ink: C.ink,
    luce: [3 * k, -4 * k],
    deco: (c) => {
      if (C.spalla) tratto(c, [punto(-8, corda * 0.2), punto(L * 0.25, corda * 0.2), punto(L * 0.62, corda * 0.26)], corda * 0.3 * k, C.spalla, [0.9, 0]);
      tratto(c, [punto(L * 0.3, 0), punto(L * 0.8, 0), punto(L + mano * 0.15, corda * 0.06)], corda * 0.07 * k, C.filo);
    },
  });
}
