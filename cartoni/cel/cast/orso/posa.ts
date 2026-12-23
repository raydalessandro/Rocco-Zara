// Quello che sanno fare l'orso, i tassi, i ricci, Sòrcio e Fagotto: lo stesso scheletro tozzo, a quattro
// zampe o ritto. Tutto facoltativo, e tutto numeri: si mescola.
import type { PosaBase } from "../../motore/contratti";
import { TAU, clamp, lerp, liscio } from "../../motore/numeri";

/** Un punto del corpo: [x verso la sua sinistra, y in giù (0 = terra), z avanti]. */
export type Punto = readonly [number, number, number];

export interface PosaTozzo extends PosaBase {
  /** 1 ritto (l'orso: seduto di guardia) … 0 a quattro zampe */
  ritta?: number;
  /** il busto che si piega avanti, in radianti; da ritto */
  china?: number;
  /** dove stanno le zampe davanti, da ritto: [la destra, la sinistra]. Senza: raccolte sul petto o a terra */
  mani?: readonly [Punto | null, Punto | null];
  /** quanto le `mani` date contano, 0…1 (1): serve per portarle e riportarle piano */
  opera?: number;
  /** quanto è pieno il passo, 0…1 (1) */
  ampiezza?: number;
  /** il collo, a quattro zampe: −1 il muso a terra … 1 alto */
  collo?: number;
  /** malinconico, 0…1 */
  triste?: number;
  rabbia?: number;
  sorpresa?: number;
  /** ognuno il suo pelo (ricci, capocava) */
  seme?: number;
}

/** La fase del passo dopo `strada` pixel, a quattro zampe. `falcata`: pixel per ciclo (sta accanto a ogni pupazzo). */
export const passoDi = (strada: number, falcata: number): number => (strada / falcata) * TAU + 0.001;

/** Dalla posa delle mani `a` alla `b`. */
export const traMani = (a: readonly [Punto, Punto], b: readonly [Punto, Punto], u: number): [Punto, Punto] =>
  a.map((p, i) => p.map((v, j) => lerp(v, b[i][j], u)) as unknown as Punto) as [Punto, Punto];

/**
 * Il doppio passo dell'orso: un, due, e il peso si posa. Dice quanta strada ha fatto (in pixel, di
 * profilo) e la fase del passo. `ciclo` secondi ogni due passi: tre quarti va, un quarto sta.
 */
export function doppioPasso(t: number, falcata = FALCATA_ORSO, ciclo = 2.4): { strada: number; passo: number } {
  const n = Math.floor(t / ciclo);
  const f = t / ciclo - n;
  const mezzo = (u: number) => liscio(clamp(u));
  const giri = n + 0.5 * mezzo(f / 0.36) + 0.5 * mezzo((f - 0.4) / 0.36);
  return { strada: giri * falcata, passo: giri * TAU + 0.001 };
}
export const FALCATA_ORSO = 379;
