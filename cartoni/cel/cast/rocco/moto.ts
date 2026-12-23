// cartoni/cel/cast/rocco/moto.ts — come si muove Rocco: la camminata, le pose pronte, l'ombra. Puro.
//
// Chi fa la regia parte da qui: le pose si mescolano con `...` e si ritoccano campo per campo.

import type { OmbraATerra } from "../../motore/contratti";
import { TAU, clamp, lerp, ondeggia } from "../../motore/numeri";
import type { PosaRocco } from "./posa";
import { APPOGGIO, FALCATA } from "./scheletro";

const SCALA = 1.65;
/**
 * Il momento del ciclo da cui si parte e in cui ci si ferma: tutte e quattro le zampe a terra, e
 * quella davanti che si vede appena posata in avanti (la sua destra tocca mezzo ciclo dopo la sinistra).
 */
const saldo = (yaw: number): number => (yaw < 0 ? 0.25 : 0.75) + (APPOGGIO - 0.75) / 2;

export interface Cammino {
  /** quando parte e quanto ci mette (secondi) */
  da: number;
  durata: number;
  /** quanti passi (uno = una zampa, un quarto di ciclo; a multipli di 4 si ferma ben piantato). Quattro passi in 1,6–2 secondi: il suo andare */
  passi: number;
  /** da che parte va: lo stesso yaw del corpo */
  yaw: number;
}
export interface Tappa {
  /** lo spostamento da sommare a x e y dell'attore, e la sua scala (viene verso di noi = cresce) */
  dx: number;
  dy: number;
  scala: number;
  /** 0 fermo … 1 a pieno passo */
  vivo: number;
  posa: Pick<PosaRocco, "yaw" | "passo" | "testaPitch" | "orecchie">;
}

/**
 * Rocco che cammina da fermo a fermo. Lo spostamento viene dalla falcata, quindi le zampe non
 * pattinano (verso di noi vale fino a una decina di passi: poi la prospettiva è troppa e si stacca);
 * quando si ferma le zampe restano dove hanno poggiato e la testa finisce dopo.
 * `testaPitch` e `orecchie` sono da SOMMARE a quelle della posa.
 */
export function cammina(t: number, { da, durata, passi, yaw }: Cammino): Tappa {
  const cicli = passi / 4;
  const sfuma = Math.min(0.9, durata / 3);
  // velocità a trapezio: parte piano, tiene il passo, frena
  const strada = (u: number) => {
    const v = clamp(u, 0, durata);
    const dentro = Math.min(v, sfuma);
    const fuori = Math.max(0, v - (durata - sfuma));
    return (dentro * dentro) / (2 * sfuma) + Math.max(0, Math.min(v, durata - sfuma) - sfuma) + (fuori - (fuori * fuori) / (2 * sfuma));
  };
  const fatto = (strada(t - da) / strada(durata)) * cicli;
  const d = fatto * FALCATA;
  const z = d * Math.cos(yaw);
  const k = 1500 / (1500 - clamp(z, -4000, 1000));
  const vivo = clamp(Math.min(t - da, da + durata - t) / sfuma);
  // dopo l'ultimo passo il muso va ancora giù e torna
  const dopo = t - da - durata;
  const assesta = dopo > -0.1 ? 0.085 * Math.exp(-2.6 * (dopo + 0.1)) * Math.sin(5.2 * (dopo + 0.1)) : 0;
  const f = fatto + saldo(yaw);
  return {
    dx: d * Math.sin(yaw) * k * SCALA,
    dy: 262 * (k - 1) * SCALA,
    scala: k,
    vivo,
    posa: {
      yaw,
      passo: f * TAU,
      testaPitch: assesta,
      // le orecchie, il suo radar, ballano a ogni appoggio
      orecchie: [0.07 * vivo * Math.cos(2 * TAU * (f - 0.5)), 0.07 * vivo * Math.cos(2 * TAU * (f - 0.45))],
    },
  };
}

/** Fermo: respira, sposta appena la testa, gira un orecchio per volta. */
export const fermo = (t: number, yaw = -0.85): PosaRocco & { orecchie: [number, number] } => {
  const scatta = (ogni: number, da: number) => {
    const u = ((t + da) % ogni) / 0.5;
    return u < 1 ? Math.sin(u * Math.PI) * 0.35 : 0;
  };
  return {
    yaw,
    testaYaw: yaw * 0.86 + ondeggia(t * 0.35, 4) * 0.03,
    testaPitch: 0.13 + Math.sin(t * 1.9 - 0.6) * 0.012,
    testaRoll: ondeggia(t * 0.5, 2) * 0.02,
    resp: Math.sin(t * 1.9),
    orecchie: [ondeggia(t * 0.8, 1) * 0.05 + scatta(3.7, 0.4), ondeggia(t * 0.7, 5) * 0.05 + scatta(5.3, 2.9)],
  };
};

/**
 * Le pose della scheda. Il corno: `cornoNascosto` gira il muso via da noi e non si vede più;
 * `siGira` lo toglie a chi gli sta davanti, a sinistra, e intanto sbircia; `cornoMostrato` lo tiene su.
 */
export const POSE = {
  piantato: { yaw: -1.15, testaYaw: -1.2, testaPitch: 0.3, pianta: 1, spinta: 0.7, vento: 0.9, orecchie: [0.75, 0.75], chiuso: 0.3, sorriso: -0.15, pup: 0.45 },
  siAbbassa: { yaw: -0.85, testaYaw: -0.62, testaPitch: 0.12, abbassa: 1, gx: -0.2, gy: 0.75, sorriso: 0.35, orecchie: [0.15, 0.15], pena: 0.35 },
  cornoNascosto: { yaw: -0.85, testaYaw: -2.7, testaPitch: 0.3, pena: 1, sorriso: -0.4, orecchie: [0.7, 0.7], collo: 30 },
  siGira: { yaw: -0.85, testaYaw: 0.62, testaPitch: 0.3, testaRoll: 0.05, gx: -0.75, gy: 0.3, pena: 1, sorriso: -0.4, orecchie: [0.75, 0.6], pup: 0.42, collo: 26 },
  cornoMostrato: { yaw: -0.85, testaYaw: -0.38, testaPitch: -0.1, sorriso: 0.75, orecchie: [0, 0], pup: 0.55, collo: -8 },
  misura: { yaw: -0.85, testaYaw: -0.7, testaPitch: 0.26, nocca: 1, gx: -0.2, gy: 0.7, sorriso: 0.1, pena: 0.3, orecchie: [0.1, 0.1] },
  dalBasso: { yaw: -0.6, testaYaw: -0.5, testaPitch: 0.34, basso: 1, gy: 0.5, sorriso: 0.15 },
} satisfies Record<string, PosaRocco>;

/** L'ombra a terra sotto di lui, giusta per come è girato. */
export const ombraSotto = (x: number, y: number, yaw = -0.85, scala = 1, forza = 0.6): OmbraATerra[] => {
  const lungo = lerp(230, 430, Math.abs(Math.sin(yaw))) * scala;
  return [
    { x: x + 10 * scala, y: y + 18 * scala, a: lungo, b: 54 * scala, forza },
    { x: x + 10 * scala, y: y + 10 * scala, a: lungo * 0.72, b: 30 * scala, forza: forza * 0.8 },
  ];
};
