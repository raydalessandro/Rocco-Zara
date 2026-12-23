// I gesti del tasso: si aprono dentro la posa, `{ yaw: 0.4, ...occhiAlleUscite(t, 2) }`.
import { clamp, lerp, liscio } from "../../motore/numeri";
import type { Punto } from "../orso/posa";
import type { PosaTasso } from "./index";

/** Quanta strada fa in un ciclo di passo a quattro zampe, di profilo (per `passoDi`). */
export const FALCATA_TASSO = 142;

/** Le zampe giunte sul petto: ascolta, cortese. */
export const GIUNTE: readonly [Punto, Punto] = [[-9, -104, 56], [9, -100, 58]];

/**
 * Parla di restare uniti, e gli occhi vanno alle uscite: da `da`, uno sguardo a un lato, uno all'altro,
 * e ritorno. Dura circa 2,2 secondi; la testa non si muove, ed è il punto.
 */
export function occhiAlleUscite(t: number, da: number): Pick<PosaTasso, "gx" | "gy"> {
  const u = t - da;
  const via = (a: number, b: number) => liscio(clamp((u - a) / 0.14)) * (1 - liscio(clamp((u - b) / 0.16)));
  return { gx: -1 * via(0, 0.75) + 1 * via(0.95, 1.8), gy: -0.12 * (via(0, 0.75) + via(0.95, 1.8)) };
}

/** Un orecchio solo che gira verso chi parla dietro di lui: da 0 a 1 in mezzo secondo. `quale`: 0 sinistra, 1 destra (a schermo). */
export function tendeLOrecchio(t: number, da: number, quale: 0 | 1): Pick<PosaTasso, "orecchie"> {
  const u = liscio(clamp((t - da) / 0.5));
  const o: [number, number] = [0, 0];
  o[quale] = lerp(0, -0.55, u);
  return { orecchie: o };
}
