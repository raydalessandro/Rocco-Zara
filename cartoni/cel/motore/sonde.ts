// cartoni/cel/motore/sonde.ts — le sonde: trovano con i numeri quello che a occhio si vede solo girando.
//
// Uno scatto è un punto del corpo che cambia corsa di colpo, tra un disegno e l'altro: di solito una posa
// cambiata in un fotogramma. Una zampa che corre si ferma di colpo a ogni passo, quindi per lei la soglia è
// più alta. Gli scatti voluti (un colpo, un crac) la regia li dichiara in `voluti`.
//
// Puro: legge i fotogrammi, non li cambia. Il metodo (misurare prima di guardare) viene dalle note di
// Papermotion, https://github.com/francozanardi/papermotion, commit 1c2e566 («field notes»); il codice è nostro.

import type { Attore, Fotogramma, Punti, Regia } from "./contratti";

/** Chi sa dire dove ha il corpo, per nome, con la sua scala. Degli altri si guarda solo dove stanno. */
export type Corpi = Readonly<Record<string, { punti: Punti; scala: number } | undefined>>;

export interface Scatto {
  t: number;
  chi: string;
  /** il punto che salta di più, e di quanto (px a schermo, a 1080p) */
  punto: string;
  px: number;
  /** il perché, se la regia lo ha dichiarato */
  voluto?: string;
}

/** Da quanti px a schermo è uno scatto: per il corpo, e per una zampa (il galoppo di Zara arriva a 83). */
const SOGLIA = { corpo: 30, zampe: 100 } as const;
/** Scatti più vicini di così (secondi) sono lo stesso. */
const INSIEME = 0.15;

function dove(a: Attore, f: Fotogramma, C: Corpi): ReturnType<Punti> {
  const c = C[a.chi];
  return c ? c.punti({ x: a.x, y: a.y, s: c.scala * (a.scala ?? 1), t: f.q }, a.posa) : { corpo: { posto: [a.x, a.y] }, zampe: {} };
}

/** Il taglio di un istante: come in ripresa.ts. */
const taglioA = (regia: Pick<Regia, "tagli">, t: number): number => {
  const n = regia.tagli.findIndex((x) => t < x.fino - 1e-6);
  return n < 0 ? regia.tagli.length - 1 : n;
};

/** Gli scatti di una fila di fotogrammi contigui, dal primo all'ultimo. */
export function scatti(ff: readonly Fotogramma[], regia: Pick<Regia, "tagli" | "voluti">, C: Corpi): Scatto[] {
  /** ogni punto di ogni figura, disegno per disegno; due folaghe sono la prima e la seconda */
  const tracce = new Map<string, { chi: string; punto: string; soglia: number; p: (readonly [number, number] | undefined)[] }>();
  ff.forEach((f, k) => {
    const quanti = new Map<string, number>();
    for (const a of f.attori) {
      const n = quanti.get(a.chi) ?? 0;
      quanti.set(a.chi, n + 1);
      const q = dove(a, f, C);
      for (const parte of ["corpo", "zampe"] as const) {
        for (const [punto, p] of Object.entries(q[parte])) {
          const id = `${a.chi}/${n}/${punto}`;
          const v = tracce.get(id) ?? { chi: `${a.chi}${n ? ` ${n + 1}` : ""}`, punto, soglia: SOGLIA[parte], p: [] };
          v.p[k] = p;
          tracce.set(id, v);
        }
      }
    }
  });
  const tagli = ff.map((f) => taglioA(regia, f.t));
  const trovati: Scatto[] = [];
  for (const { chi, punto, soglia, p } of tracce.values()) {
    for (let k = 2; k < ff.length; k++) {
      const [a, b, c] = [p[k - 2], p[k - 1], p[k]];
      // tra un taglio e l'altro non c'è niente da misurare
      if (!a || !b || !c || tagli[k - 2] !== tagli[k]) continue;
      const v = Math.hypot(c[0] - 2 * b[0] + a[0], c[1] - 2 * b[1] + a[1]) * ff[k].camera.z;
      if (v > soglia) trovati.push({ t: ff[k].t, chi, punto, px: Math.round(v) });
    }
  }
  // di uno scatto resta il punto che salta di più
  const out: Scatto[] = [];
  for (const s of trovati.sort((a, b) => b.px - a.px)) {
    if (out.some((o) => o.chi === s.chi && Math.abs(o.t - s.t) < INSIEME)) continue;
    const v = regia.voluti?.find((x) => s.t >= x.da - 1e-6 && s.t <= x.a + 1e-6);
    out.push(v ? { ...s, voluto: v.perche } : s);
  }
  return out.sort((a, b) => a.t - b.t);
}
