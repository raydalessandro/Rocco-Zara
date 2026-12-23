// I mestieri delle zampe di lontra: si aprono dentro la posa, `{ ...annoda(t), yaw: 0.6 }`.
import { lerp, TAU } from "../../motore/numeri";
import type { PosaLontra, Punto } from "./posa";

export const RIPOSO: [Punto, Punto] = [[-15, -112, 50], [15, -110, 50]];

/** Da un posto delle zampe all'altro. */
export const traMani = (a: [Punto, Punto], b: [Punto, Punto], u: number): [Punto, Punto] =>
  a.map((p, i) => p.map((v, j) => lerp(v, b[i][j], u)) as Punto) as [Punto, Punto];

/** Annoda la rete, senza guardarla: due giri e uno strappo, ogni due secondi e mezzo. */
export function annoda(t: number): Pick<PosaLontra, "mani" | "rete"> {
  const f = ((t / 2.5) % 1) * TAU;
  const tira = Math.pow(Math.max(0, Math.sin(f - 3.9)), 3);
  const gira = 1 - tira;
  return {
    rete: 1,
    mani: [
      [-14 - 20 * tira + Math.cos(f * 2) * 9 * gira, -122 - 10 * tira + Math.sin(f * 2) * 8 * gira, 58],
      [13 + 20 * tira, -118 - 6 * tira + Math.sin(f) * 2, 56],
    ],
  };
}

/** Tòc tòc col palmo sul bordo della barca: due colpi da `a`. `bordo` è dove batte la zampa sinistra. */
export function tocca(t: number, a: number, bordo: Punto): Punto {
  const su = (da: number) => {
    const u = (t - da) / 0.3;
    return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
  };
  // alza, batte; alza un po' meno, batte; poi la zampa resta a sentire
  return [bordo[0], bordo[1] - 34 * su(a - 0.3) - 22 * su(a), bordo[2]];
}
