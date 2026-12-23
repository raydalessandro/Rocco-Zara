// Quello che le scene di Zara sola (s01–s10) hanno in comune: come sta, come corre, e i suoni.
//
// Come nell'incontro, nessun secondo scritto a mano nella recitazione: si contano le parole
// (`quando`) o i rumori (`rumore`). Fissi ci sono solo gli stacchi, messi nelle pause.

import type { PosaZara } from "../../../cel/cast/zara/posa";
import type { Attore, Battuta, Istante, OmbraATerra } from "../../../cel/motore/contratti";
import { lerp, ondeggia } from "../../../cel/motore/numeri";
import { ciglia } from "./incontro";

/** Un rumore scritto nel copione si sposta con la voce: sta a `k` della didascalia, che ha 0,3 s di margine per parte. */
export const rumore = (b: Battuta, k: number): number => lerp(b.da - 0.3, b.a + 0.3, k);

/** Il galoppo che si sente in s02: cicli al secondo, e la strada che ne viene (px al secondo, di profilo). */
export const GALOPPO = 1.21;
export const VELOCE = GALOPPO * 660;

/** Zara da sola, viva: respira, un orecchio per volta, la testa mai del tutto ferma. */
export const vita = (i: Istante, istanti: readonly number[] = []): PosaZara & { orecchie: [number, number]; chiuso: number } => ({
  testaRoll: ondeggia(i.mondo * 0.6, 7) * 0.02,
  resp: Math.sin(i.mondo * 2.2),
  orecchie: [0.04 + ondeggia(i.mondo, 3) * 0.07, 0.04 + ondeggia(i.mondo * 1.1, 9) * 0.07],
  chiuso: ciglia(i, "zara", istanti),
  pup: 0.46,
});

export const zara = (x: number, y: number, posa: PosaZara, altro: Partial<Attore> = {}): Attore => ({ chi: "zara", x, y, posa, ...altro });

/** L'ombra sotto di lei; più lunga quando è in piedi o acquattata. */
export const ombra = (x: number, y: number, lunga = 215, forza = 0.55): OmbraATerra[] => [
  { x: x - 10, y: y + 9, a: lunga, b: 34, forza },
  { x: x + 4, y: y + 6, a: lunga * 0.62, b: 19, forza: forza * 0.8 },
];

/** La roccia bassa le sta davanti: un'ombra sotto di lei cadrebbe sulla pietra, davanti alle zampe. */
export const DIETRO_LA_ROCCIA: Partial<Attore> = { appoggia: false };
