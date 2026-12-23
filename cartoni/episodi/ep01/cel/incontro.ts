// Quello che le scene dell'incontro (s11–s15c) hanno in comune: dove stanno i due in cima alla
// Soglia, come stanno quando nessuno fa niente, e come ci si aggancia alle parole.
//
// Nessun secondo scritto a mano nella recitazione: `quando(b, "le zampe")` dice a che punto
// della battuta arriva una parola, così se una ripresa cambia i gesti la seguono. Di fissi ci
// sono solo gli stacchi (`tagli`), messi nelle pause.

import { fermo, ombraSotto } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { PosaZara } from "../../../cel/cast/zara/posa";
import type { Attore, Battuta, Cosa, Istante, OmbraATerra } from "../../../cel/motore/contratti";
import { batti, lerp, ondeggia } from "../../../cel/motore/numeri";

/** Dove poggiano, in cima. */
export const TERRA = 1190;
export const X_ZARA = 1080;
export const X_ROCCO = 1880;
/** Il ramo secco sotto la zampa davanti di Rocco. */
export const RAMO = { x: X_ROCCO - 50, y: 1258 } as const;
/** Il sole è basso a destra, alle spalle di Rocco: il cielo è lo stesso per tutto l'incontro. */
export const CIELO = 2;
export const MONDO = 40;

type Posa<P> = P & { orecchie: [number, number]; chiuso: number };

/** A che secondo della scena arriva una parola: la voce va a passo quasi costante, basta contare le lettere. */
export function quando(b: Battuta, parola: string): number {
  const k = b.testo.indexOf(parola);
  if (k < 0) throw new Error(`«${parola}» non c'è in «${b.testo}»`);
  return lerp(b.da, b.a, k / b.testo.length);
}

/** Le ciglia, mai mentre `chi` attacca a parlare. */
export const ciglia = (i: Istante, chi: string, istanti: readonly number[]): number =>
  batti(i.t, istanti.filter((a) => !i.battute.some((b) => b.chi === chi && a > b.da - 0.45 && a < b.da + 0.3)));

/** Rocco che aspetta: respira, un orecchio per volta, un po' in pena. */
export const roccoSta = (i: Istante, istanti: readonly number[] = []): Posa<PosaRocco> => ({
  ...fermo(i.mondo),
  testaYaw: -0.72 + ondeggia(i.mondo * 0.35, 4) * 0.02,
  testaPitch: 0.16 + Math.sin(i.mondo * 1.9 - 0.6) * 0.012,
  gx: -0.5,
  gy: 0.4,
  sorriso: 0.05,
  pena: 0.4,
  pup: 0.52,
  chiuso: Math.max(0.05, ciglia(i, "rocco", istanti)),
  bocca: i.bocca("rocco"),
});

/** Zara seduta che guarda in su. */
export const zaraSta = (i: Istante, istanti: readonly number[] = []): Posa<PosaZara> => ({
  yaw: 0.66,
  testaYaw: 0.62,
  testaPitch: -0.2,
  testaRoll: ondeggia(i.mondo * 0.6, 7) * 0.02,
  gx: 0.45,
  gy: -0.5,
  sorriso: 0,
  pup: 0.46,
  coda: 0,
  resp: Math.sin(i.mondo * 2.2),
  orecchie: [ondeggia(i.mondo, 3) * 0.07, ondeggia(i.mondo * 1.1, 9) * 0.07],
  chiuso: Math.max(0.04, ciglia(i, "zara", istanti)),
  bocca: i.bocca("zara"),
});

export const rocco = (x: number, posa: PosaRocco, altro: Partial<Attore> = {}): Attore => ({ chi: "rocco", x, y: TERRA, posa, bordo: 0.95, ...altro });
export const zara = (x: number, posa: PosaZara, altro: Partial<Attore> = {}): Attore => ({ chi: "zara", x, y: TERRA, posa, ...altro });

/** Dentro l'ombra di lui: niente filo di sole, e il fresco addosso. */
export const NELL_OMBRA: Partial<Attore> = { bordo: 0.2, ombraAddosso: { x: -500, forza: 0.36 } };

/** L'ombra sotto di lei. */
export const ombraZara = (x: number, y = TERRA, lunga = 215): OmbraATerra[] => [
  { x: x - 20, y: y + 10, a: lunga, b: 36, forza: 0.55 },
  { x: x + 6, y: y + 6, a: lunga * 0.62, b: 20, forza: 0.45 },
];
/** Le ombre dei due; `avanza` 0…1: quanto quella di Rocco è arrivata fino a lei. */
export const ombreDeiDue = (xr: number, xz: number, avanza = 0): OmbraATerra[] => [
  ...ombraSotto(xr, TERRA, -0.85),
  ...(avanza > 0 ? [{ x: lerp(xr - 60, (xr + xz) / 2 - 60, avanza), y: TERRA + 14, a: lerp(380, (xr - xz) / 2 + 330, avanza), b: 64, forza: 0.6 }] : []),
  ...ombraZara(xz),
];

// ---- il canneto (s15a, s15b): un altro luogo, `soglia_riva`
/** Dove poggiano sulla riva. */
export const RIVA = 1262;
/** Il canneto che non ci fu più: da qui a qui, davanti alla radura. */
export const CANNETO = { da: 1620, a: 2480 } as const;
/** Dove si ferma Rocco dopo i tre passi. */
export const FINE_PASSI = 1960;

/** Le canne attorno a Rocco: due file dietro di lui e una, più rada, davanti. `petto` = fin dove è arrivato. */
export const canneAttorno = (petto?: number): Cosa[] => [
  { tipo: "canne", piano: "dietro", dati: { da: CANNETO.da - 60, a: CANNETO.a - 40, y: RIVA - 46, quante: 34, seme: 21, alte: 470, fronte: petto, verso: -1 } },
  { tipo: "canne", piano: "dietro", dati: { da: CANNETO.da, a: CANNETO.a, y: RIVA - 14, quante: 30, seme: 12, alte: 430, fronte: petto, verso: -1 } },
  { tipo: "canne", dati: { da: CANNETO.da + 20, a: CANNETO.a - 60, y: RIVA + 44, quante: 15, seme: 5, alte: 340, fronte: petto, verso: -1 } },
];
