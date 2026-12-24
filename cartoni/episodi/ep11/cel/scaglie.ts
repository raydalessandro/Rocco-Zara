// L'ombra della loggia (s06, s15, s20): Aspide, la scaglia, la fila. La stessa inquadratura ogni volta.
import { RIPIANO } from "../../../cel/luoghi/anguicorte_ombra";
import type { Attore, Cosa, Istante } from "../../../cel/motore/contratti";
import type { Punto } from "../../../cel/motore/camera";
import { lerp, liscio, rampa } from "../../../cel/motore/numeri";
import { aspide, davanti } from "./comune";

/** Una scaglia ogni 72 px: è il passo della fila dipinta. */
const PASSO = 72;
/** Alta come quelle dipinte; `y` è il suo centro. */
const GRANDE = 0.225;
const POSTO = { x: 2044, y: RIPIANO.y + 2 - 62 } as const;
export const CAMPO: Punto = [2010, 930, 1.05];
export const VICINO: Punto = [2130, 905, 2.5];

export interface Lista {
  /** quando comincia a incidere, quando ha finito, quando la mette a posto */
  incide: number;
  finito: number;
  posa: number;
  /** quante ce ne sono già, oltre a quelle dipinte */
  prima: number;
}
export function lei(i: Istante, L: Lista): Attore {
  const { t } = i;
  const lavora = rampa(t, L.incide - 0.5, L.incide) * (1 - rampa(t, L.finito, L.finito + 0.6));
  const dopo = rampa(t, L.posa + 0.2, L.posa + 1.2);
  const x = POSTO.x + L.prima * PASSO + 285;
  return aspide(i, x, RIPIANO.y, {
    yaw: -0.7, testaYaw: lerp(-0.75, -0.95, dopo), testaPitch: 0.1 + 0.28 * lavora + 0.05 * lavora * Math.sin((t - L.incide) * 5), alzata: 0.5 - 0.1 * lavora,
    gy: 0.5 * lavora, gx: -0.2, coda: 0.3 * lavora,
  });
}
export function scaglie(i: Istante, L: Lista): Cosa[] {
  const { t } = i;
  const fuori: Cosa[] = [];
  for (let k = 0; k < L.prima; k++) fuori.push({ tipo: "scaglia_cera", piano: "dietro", dati: { x: POSTO.x + k * PASSO, y: POSTO.y, scala: GRANDE, fatto: 1 } });
  const u = liscio(rampa(t, L.posa, L.posa + 1.1));
  const posto = POSTO.x + L.prima * PASSO;
  fuori.push(davanti("scaglia_cera", { x: lerp(posto + 118, posto, u), y: lerp(RIPIANO.y - 42, POSTO.y, u) - 16 * Math.sin(Math.PI * u), scala: lerp(0.25, GRANDE, u), fatto: rampa(t, L.incide, L.finito), punta: t > L.incide - 0.2 && t < L.finito + 0.2 ? 1 : 0 }));
  return fuori;
}
