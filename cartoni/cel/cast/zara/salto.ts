// Zara che salta: la posa di ogni momento di un `salta` del motore, da mescolare con quella che la regia vuole. Puro.
import { TAU, clamp, lerp, liscio } from "../../motore/numeri";
import type { InSalto } from "../../motore/salto";
import type { PosaZara } from "./posa";

/** Nella corsa: dove è tutta distesa, e dove tende avanti le zampe per toccare (in cicli). */
const DISTESA = 0.42;
const TOCCA = 0.3;

/**
 * `passo`: se arriva correndo, la fase della corsa allo stacco (radianti): le zampe vanno avanti da lì.
 * Senza, parte da ferma.
 */
export function posaSalto(s: InSalto, yaw: number, passo?: number): PosaZara {
  const parte = passo === undefined ? DISTESA : passo / TAU;
  // un ciclo circa, fino a che le zampe davanti cercano terra
  const arriva = Math.ceil(parte + 0.6 - TOCCA) + TOCCA;
  const { carica: c, assorbe: k, toccato } = s;
  const via = passo === undefined ? liscio(clamp((0.08 - c * 0.2 + s.u) / 0.2)) * (s.u > 0 ? 1 : 0) : 1;
  const bassa = Math.max(0.55 * c, 0.5 * k);
  return {
    yaw,
    inPiedi: 1 - bassa,
    acquattata: bassa,
    schiaccia: 0.35 * c + 0.55 * k,
    corsa: 1,
    passo: lerp(parte, arriva, s.u) * TAU,
    ampiezza: via * (1 - liscio(clamp(toccato / 0.22))),
    frena: 0.7 * k,
    collo: 0.25 * k,
    testaPitch: 0.12 * c - 0.1 * Math.sin(Math.PI * s.u) + 0.1 * k,
    coda: lerp(0.35, 0.75, Math.sin(Math.PI * s.u)),
    orecchie: [0.45 * Math.sin(Math.PI * s.u), 0.45 * Math.sin(Math.PI * s.u)],
  };
}
