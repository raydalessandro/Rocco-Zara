// cartoni/cel/inserti/primo_nodo.ts — da vicino: la scaglia del remo, e la corda che ci si stringe attorno (ep04 p.18).
//
// Vista dall'alto, sopra la pietra. (x, y) è il centro della scaglia. `stretta` 0…1 chiude i tre giri;
// a 1 il nodo ha la forma di quelli di Toraki (inserti/corda.ts). Le zampe sono l'inserto `zampa`:
// `CAPI` dice dove tengono la corda.

import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, clamp, curva, lerp, liscio } from "../motore/numeri";
import { treccia } from "./corda";

export interface DatiPrimoNodo {
  x: number;
  y: number;
  /** 0 = i giri larghi, 1 = chiuso; senza, c'è solo la scaglia */
  stretta?: number;
  /** la corda c'è (true) */
  corda?: boolean;
}

const LEGNO = { chiaro: "#dcbb86", vena: "#a97f4e", vecchio: "#8b6f50", ink: "#3b2a1c" };
const R = 17;
const ANG = -1.18;

/** La mano che tira: dove sta la corda a sinistra e a destra, rispetto al centro. */
export const CAPI = (stretta: number): readonly [P, P] => {
  const k = liscio(clamp(stretta));
  return [
    [lerp(-215, -262, k), lerp(64, 34, k)],
    [lerp(215, 262, k), lerp(-46, -26, k)],
  ];
};

function scaglia(pn: Penna, x: number, y: number): void {
  const { c } = pn;
  const ca = Math.cos(ANG);
  const sa = Math.sin(ANG);
  const q = (l: number, v: number): P => [x + l * ca - v * sa, y + l * sa + v * ca];
  // staccata coi denti: un capo a punta lunga, l'altro strappato in tre schegge
  const bordo: readonly P[] = [[-168, -8], [-120, -36], [-40, -45], [50, -42], [118, -36], [152, -40], [136, -20], [170, -10], [140, 6], [160, 26], [112, 32], [30, 42], [-60, 40], [-128, 22]];
  const F = new Forma().poli(bordo.flatMap((p, i) => {
    const n = bordo[(i + 1) % bordo.length];
    return i >= 4 && i <= 10 ? [q(p[0], p[1])] : [q(p[0], p[1]), q((p[0] + n[0]) / 2, (p[1] + n[1]) / 2 + (p[1] > 0 ? 3 : -3))];
  }));
  c.save();
  c.translate(-pn.luce.lato * 10, 15);
  c.globalCompositeOperation = "multiply";
  c.fillStyle = "rgba(112,92,104,.6)";
  c.fill(F.p);
  c.restore();
  pezzo(pn, F, {
    base: LEGNO.chiaro,
    ink: LEGNO.ink,
    luce: [7, -9],
    deco: (c) => {
      // la pelle vecchia del remo, lisciata dal lago, resta su un lato solo
      c.fillStyle = LEGNO.vecchio;
      c.beginPath();
      for (const p of [[-190, 50], [-128, 14], [-50, 24], [40, 25], [112, 18], [190, 60]] as const) c.lineTo(...(q(p[0], p[1]) as [number, number]));
      c.fill();
      for (const [v, a, b] of [[-26, -110, 120], [-14, -140, 60], [-3, -80, 140], [9, -130, 100], [-20, 70, 140]]) tratto(c, [q(a, v), q((a + b) / 2, v + 4), q(b, v - 1)], 3.4, LEGNO.vena, [0.3, 0]);
      // due tacche tonde: i denti
      for (const [l, v] of [[104, -24], [112, 8]]) tratto(c, [q(l - 5, v - 9), q(l + 5, v), q(l - 4, v + 9)], 6, "rgba(92,60,34,.75)", [0.2, 0.2]);
    },
  });
}

function primoNodo(pn: Penna, { x, y, stretta = 0, corda = true }: DatiPrimoNodo): void {
  if (!corda) return scaglia(pn, x, y);
  const k = liscio(clamp(stretta));
  const { c } = pn;
  const [A, B] = CAPI(stretta);
  const su = lerp(112, 57, k);
  const largo = lerp(52, 21, k);
  const passo = lerp(62, 31, k);
  /** un punto di un giro: 0 = in basso sopra la scaglia … π in alto … 2π di nuovo in basso, da sotto */
  const giro = (n: number, a: number): P => {
    const cx = x + (n - 1) * passo;
    const storto = lerp(16, 3, k) * (n - 1);
    return [cx - Math.sin(a) * largo + Math.cos(a) * -8 + storto * Math.cos(a), y + Math.cos(a) * su * (1 + 0.05 * (n % 2)) + 4];
  };
  const arco = (n: number, a: number, b: number) => Array.from({ length: 19 }, (_, i) => giro(n, lerp(a, b, i / 18)));
  const lungo = (P: readonly P[]) => treccia(pn, curva(P, 7), R);
  // l'ombra dei giri sulla pietra
  c.save();
  c.translate(-pn.luce.lato * 9, 14);
  c.globalCompositeOperation = "multiply";
  c.fillStyle = "rgba(112,92,104,.5)";
  for (const n of [0, 1, 2]) c.fill(new Forma().catena(arco(n, 0, Math.PI * 2).map((p) => [p[0], p[1], R])).p);
  c.restore();
  // sotto: la metà dei giri che passa dietro la scaglia, e il capo che va a destra
  for (const n of [0, 1, 2]) treccia(pn, arco(n, Math.PI, Math.PI * 2), R);
  const alto = giro(2, Math.PI);
  lungo([[alto[0] - 4, alto[1] + 8], [alto[0] + lerp(56, 24, k), alto[1] - lerp(20, -8, k)], [x + lerp(150, 120, k), y - lerp(120, 34, k)], [x + B[0], y + B[1]], [x + 620, y + lerp(24, -34, k)], [x + 1300, y + 40]]);
  scaglia(pn, x, y);
  // sopra: il capo che viene da sinistra, le tre fasce, e quella di traverso che chiude
  const basso = giro(0, 0);
  lungo([[x - 1300, y + 10], [x - 640, y + lerp(110, 52, k)], [x + A[0], y + A[1]], [x - lerp(130, 100, k), y + lerp(118, 50, k)], [basso[0] - lerp(30, 8, k), basso[1] + 6], [basso[0], basso[1] - 8]]);
  for (const n of [0, 1, 2]) treccia(pn, arco(n, 0, Math.PI), R);
  const t = lerp(1.35, 1, k);
  lungo([[x - passo - largo * 0.5, y - su * 0.62 * t], [x - 16, y - lerp(58, 14, k)], [x + 16, y + lerp(34, 13, k)], [x + passo + largo * 0.4, y + su * 0.66 * t]]);
}

export const inserto: Inserto<DatiPrimoNodo> = { id: "primo_nodo", disegna: primoNodo };
