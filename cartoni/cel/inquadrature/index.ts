// cartoni/cel/inquadrature/index.ts — un'emozione, un'inquadratura: la grammatica di docs/INQUADRATURE.md in numeri.
//
//   const Q = [quadro("diffidenza", [Z, R]), quadro("vergogna", [R], { verso: 1 })];
//   tagli: [taglio(Q[0], 4.7), taglio(Q[1], 99)],   camera: (i) => respiro(perTaglio(i, Q), i.mondo),
//
// La regia dice chi c'è e che cosa prova; qui si calcola dove sta la camera, dalla grandezza vera
// delle teste. Ne esce una mossa come quelle scritte a mano: si può sempre ritoccare. Puro, e senza
// nomi della storia: le misure dei personaggi stanno in teste.ts.

import type { Punto } from "../motore/camera";
import type { Fuoco, Taglio } from "../motore/contratti";

/** Una testa nel mondo del luogo: il centro (senza orecchie né corna) e quanto è alta. */
export interface Testa {
  x: number;
  y: number;
  h: number;
}

interface Forma {
  /** quanto è alta la testa, in parti di quadro (0,1 lontano … 0,45 primo piano). In due: il massimo, per la testa più grande */
  testa: number;
  /**
   * quanto spazio c'è davanti al muso, in parti di quadro. 0,5 = in mezzo; 0,65 = guarda verso il largo;
   * 0,25 = guarda il bordo vicino, e il vuoto gli resta dietro la nuca
   */
  davanti: number;
  /** a che altezza del quadro sta la testa: 0 in cima, 1 in fondo. In due: il punto di mezzo tra le teste */
  su: number;
  /** in due: quanto quadro c'è tra una testa e l'altra (vince `testa` se le teste verrebbero troppo grandi) */
  tra?: number;
  /** il movimento lungo il taglio: 1 fermo, 1,1 si avvicina, 0,9 si allontana */
  stringe: number;
  fuoco: Fuoco;
  /** quanto dura di solito il taglio, in secondi */
  dura: readonly [number, number];
}

export const EMOZIONI = {
  solitudine: { testa: 0.12, davanti: 0.68, su: 0.66, stringe: 1, fuoco: "tutto", dura: [5, 7] },
  meraviglia: { testa: 0.13, davanti: 0.66, su: 0.62, tra: 0.2, stringe: 0.88, fuoco: "tutto", dura: [5, 7] },
  diffidenza: { testa: 0.36, davanti: 0.6, su: 0.45, tra: 0.52, stringe: 1, fuoco: "tutto", dura: [3.5, 5] },
  tenerezza: { testa: 0.42, davanti: 0.56, su: 0.5, tra: 0.34, stringe: 1.08, fuoco: "figure", dura: [4, 6] },
  vergogna: { testa: 0.4, davanti: 0.27, su: 0.5, stringe: 0.95, fuoco: "figure", dura: [4, 6] },
  orgoglio: { testa: 0.42, davanti: 0.5, su: 0.36, stringe: 1.06, fuoco: "figure", dura: [2.5, 4] },
  paura: { testa: 0.17, davanti: 0.5, su: 0.74, stringe: 1, fuoco: "tutto", dura: [2.5, 3.5] },
  riparo: { testa: 0.36, davanti: 0.55, su: 0.5, tra: 0.26, stringe: 1.06, fuoco: "figure", dura: [5, 7] },
  sforzo: { testa: 0.5, davanti: 0.45, su: 0.5, stringe: 1, fuoco: "figure", dura: [4, 7] },
  coraggio: { testa: 0.36, davanti: 0.5, su: 0.44, stringe: 1.14, fuoco: "figure", dura: [4, 6] },
  colpa: { testa: 0.14, davanti: 0.5, su: 0.6, stringe: 1, fuoco: "tutto", dura: [5, 6] },
  lite: { testa: 0.3, davanti: 0.3, su: 0.48, tra: 0.62, stringe: 1, fuoco: "tutto", dura: [4, 6] },
  intesa: { testa: 0.3, davanti: 0.55, su: 0.46, tra: 0.3, stringe: 1, fuoco: "figure", dura: [4, 6] },
  buffo: { testa: 0.16, davanti: 0.5, su: 0.52, tra: 0.4, stringe: 1, fuoco: "tutto", dura: [3, 5] },
  minaccia: { testa: 0.24, davanti: 0.7, su: 0.4, tra: 0.56, stringe: 1, fuoco: "tutto", dura: [2.5, 4] },
  nostalgia: { testa: 0.3, davanti: 0.68, su: 0.52, stringe: 0.9, fuoco: "figure", dura: [5, 7] },
  quiete: { testa: 0.13, davanti: 0.56, su: 0.58, tra: 0.16, stringe: 1, fuoco: "tutto", dura: [5, 8] },
} as const satisfies Record<string, Forma>;
export type Emozione = keyof typeof EMOZIONI;

export interface Scelte extends Partial<Forma> {
  /** da che parte guarda chi è da solo in quadro: 1 destra, −1 sinistra (1) */
  verso?: 1 | -1;
  /** la tela del luogo (`luogo.misura`): la camera non ne esce. Senza, si ferma solo al bordo alto e a zMin 0,65 */
  misura?: { w: number; h: number; zMin: number };
}

export interface Quadro {
  da: Punto;
  a: Punto;
  morbida: true;
  fuoco: Fuoco;
  dura: readonly [number, number];
}

const W = 1920;
const H = 1080;
const stretto = (x: number, a: number, b: number) => (a > b ? (a + b) / 2 : Math.min(b, Math.max(a, x)));

/** La mossa di camera di un'emozione, su una testa o su due. `altro` cambia quello che serve in quel momento. */
export function quadro(e: Emozione, teste: readonly [Testa] | readonly [Testa, Testa], altro: Scelte = {}): Quadro {
  const { verso = 1, misura, ...ritocchi } = altro;
  const F: Forma = { ...EMOZIONI[e], ...ritocchi };
  const [p, s] = teste;
  let z = (F.testa * H) / Math.max(p.h, s?.h ?? 0);
  if (s) z = Math.min(z, ((F.tra ?? 0.4) * W) / Math.max(1, Math.abs(p.x - s.x)));
  const cx = s ? (p.x + s.x) / 2 : p.x;
  const cy = s ? (p.y + s.y) / 2 : p.y;
  // dove cade quel punto nel quadro
  const u = s ? 0.5 : verso > 0 ? 1 - F.davanti : F.davanti;
  const punto = (zoom: number): Punto => {
    const k = Math.max(zoom, misura?.zMin ?? 0.65);
    const mx = W / 2 / k;
    const my = H / 2 / k;
    const x = cx + ((0.5 - u) * W) / k;
    const y = cy + ((0.5 - F.su) * H) / k;
    return misura ? [stretto(x, mx, misura.w - mx), stretto(y, my, misura.h - my), k] : [x, Math.max(y, my), k];
  };
  // il movimento sta a cavallo della misura giusta
  const m = Math.sqrt(F.stringe);
  return { da: punto(z / m), a: punto(z * m), morbida: true, fuoco: F.fuoco, dura: F.dura };
}

/** Il taglio che va con un quadro: il fuoco lo porta lui. */
export const taglio = (q: Quadro, fino: number, altro: Omit<Taglio, "fino"> = {}): Taglio => ({ fino, fuoco: q.fuoco, ...altro });
