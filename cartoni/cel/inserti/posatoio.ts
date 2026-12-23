// Il ramo secco sopra la riva, dove si posa Cècca. Entra da un lato del quadro; (x, y) è dove si poggia.
// `u`: secondi da quando lei è volata via (negativi o niente: è ancora posata): il ramo rimbalza.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, curva3, lerp } from "../motore/numeri";

export interface DatiPosatoio {
  x: number;
  y: number;
  /** da dove entra: −1 da sinistra, 1 da destra */
  lato?: number;
  /** quanto è lungo fino al bordo (px del mondo) */
  lungo?: number;
  u?: number;
  scala?: number;
}

/** Di quanto si abbassa il ramo nel punto dove sta lei (px): serve anche a chi posa l'uccello. */
export const molla = (u: number): number => (u <= 0 ? 0 : -Math.sin(u * 15) * Math.exp(-u * 3.2) * 20);

function posatoio(pn: Penna, { x, y, lato = -1, lungo = 900, u = -1, scala = 1 }: DatiPosatoio): void {
  const { c } = pn;
  const w = pn.w * 0.95;
  const m = molla(u);
  // a: distanza dal posatoio verso la radice (positiva) o la punta (negativa)
  const Q = (a: number, b: number, r: number) => [x + lato * a * scala, y + (b + 13) * scala + m * lerp(1.5, 0, Math.min(1, Math.max(0, (a + 260) / (lungo / scala + 260)))), r * scala];
  const L = lungo / scala;
  const ramo = (P: readonly P[], semi: number) => {
    const C = curva3(P.map(([a, b, r]) => Q(a, b, r)), 7).map((q, i) => [q[0], q[1] + Math.sin(i * 1.7 + semi) * q[2] * 0.09, q[2] * (1 + Math.sin(i * 2.6 + semi) * 0.08)]);
    pezzo(pn, new Forma().catena(C), {
      base: "#8b7661",
      w,
      ink: "#33251e",
      luce: [4 * scala, -7 * scala],
      ombra: "rgb(168,146,160)",
      deco: (c) => {
        // corteccia secca: solchi lunghi, qualche placca chiara
        for (let i = 0; i + 7 < C.length; i += 4)
          tratto(c, C.slice(i, i + 7).map((q, j) => [q[0], q[1] + q[2] * (((i / 4) % 3) - 1) * 0.5 + j * 0.3]), 2.6 * scala, i % 8 ? "rgba(62,44,34,.55)" : "rgba(222,204,172,.7)", [0.2, 0.2]);
      },
    });
  };
  ramo([[-90, -22, 9], [-150, -64, 6], [-172, -118, 3]], 2);
  ramo([[250, 6, 12], [205, 62, 7], [150, 96, 3]], 4);
  ramo([[L, 46, 30], [L * 0.62, 14, 24], [280, 12, 19], [90, -2, 15], [0, 0, 13], [-90, -20, 10], [-190, -28, 6.5], [-262, -58, 2.5]], 0);
  // il moncone spezzato
  const k = Q(118, -12, 8);
  ramo([[122, -4, 9], [108, -34, 7.5]], 1);
  for (const i of [-1, 0, 1]) tratto(c, [[k[0] - lato * 2 + i * 5 * scala, k[1] - 22 * scala], [k[0] - lato * 6 + i * 6 * scala, k[1] - (34 + (i ? 0 : 8)) * scala]], 5 * scala, "#d9c29b", [1, 0]);
}

export const inserto: Inserto<DatiPosatoio> = { id: "posatoio", disegna: posatoio };
