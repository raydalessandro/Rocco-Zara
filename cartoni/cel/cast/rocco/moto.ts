// cartoni/cel/cast/rocco/moto.ts — come si muove Rocco: la camminata, le pose pronte, l'ombra. Puro.
//
// Chi fa la regia parte da qui: le pose si mescolano con `...` e si ritoccano campo per campo.

import type { OmbraATerra } from "../../motore/contratti";
import { TAU, clamp, lerp, liscio, ondeggia } from "../../motore/numeri";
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
  /** seduto a terra; di spalle: yaw 2.7 (il muso segue da solo) */
  seduto: { yaw: -0.85, testaYaw: -0.7, testaPitch: 0.1, siede: 1, sorriso: 0.25, orecchie: [0.05, 0.05] },
  /** al centro della barca: stretto, rigido, non osa respirare (niente `resp`; parla solo la bocca) */
  inBarca: { yaw: -0.7, testaYaw: -0.55, testaPitch: 0.02, siede: 1, raccolto: 1, sorriso: -0.1, pena: 0.45, pup: 0.36, orecchie: [0.12, 0.12] },
  /** tiene su una passerella con la schiena */
  regge: { yaw: -1.2, testaYaw: -1.05, testaPitch: 0.3, pianta: 0.8, collo: 30, sorriso: 0.2, orecchie: [0.4, 0.4] },
  /** di traverso nel varco: la corrente gli sbatte sul fianco che si vede */
  traverso: { yaw: -1.3, testaYaw: -1.1, testaPitch: 0.16, pianta: 1, spinta: 0.7, acqua: 150, corrente: 1, bagnato: 1, sorriso: -0.2, pena: 0.3, chiuso: 0.2, orecchie: [0.6, 0.6] },
  /** l'acqua quasi sopra: restano il dorso e il muso, tenuto alto */
  sommerso: { yaw: -1.3, testaYaw: -1.15, testaPitch: -0.36, pianta: 1, spinta: 0.45, acqua: 256, corrente: 0.7, bagnato: 1, sorriso: -0.3, pena: 0.7, chiuso: 0.3, orecchie: [0.7, 0.7], collo: -60 },
  /** all'alba, diventato riva: fango dappertutto */
  infangato: { yaw: -0.95, testaYaw: -0.7, testaPitch: 0.24, pianta: 0.7, fango: 1, sorriso: 0.1, pena: 0.4, chiuso: 0.25, orecchie: [0.55, 0.55] },
} satisfies Record<string, PosaRocco>;

/** Dorme in piedi: il respiro lungo, il muso che scende, un orecchio che resta di guardia, il fiato nel freddo. */
export const dorme = (t: number, yaw = -0.85): PosaRocco => {
  const ciclo = 5.6;
  const u = ((t % ciclo) + ciclo) % ciclo / ciclo;
  // inspira in due quinti del tempo, poi lascia andare piano
  const resp = u < 0.4 ? -Math.cos((u / 0.4) * Math.PI) : Math.cos(((u - 0.4) / 0.6) * Math.PI);
  const scatto = ((t + 2.2) % 9) / 0.45;
  return {
    yaw,
    testaYaw: yaw * 0.9,
    testaPitch: 0.46 - 0.035 * resp,
    testaRoll: 0.04,
    collo: 46 - 5 * resp,
    chiuso: 1,
    sorriso: 0.12,
    resp: resp * 1.8,
    orecchie: [0.62 - 0.03 * resp, 0.5 - 0.03 * resp - (scatto < 1 ? Math.sin(scatto * Math.PI) * 0.3 : 0)],
    fiato: u > 0.45 ? clamp((u - 0.45) / 0.5) : 0,
  };
};

export interface Saggio {
  posa: Pick<PosaRocco, "avanti" | "gradino" | "zampaAlta" | "testaPitch" | "gy">;
  /** quanto carica, 0…1: di qui la barca prende quanto scendere */
  peso: number;
}
/**
 * La trattativa: appoggia una zampa su qualcosa che cede, e la ritira. `alto` è il bordo (px) e
 * `cede` quanto scende sotto il suo peso: la zampa scende con lui. Dura 2,8 secondi da `da`.
 * `testaPitch` è da SOMMARE a quella della posa.
 */
export function saggia(t: number, { da, alto, cede = 0 }: { da: number; alto: number; cede?: number }): Saggio {
  const u = t - da;
  const va = liscio(clamp(u / 0.8)) - liscio(clamp((u - 1.9) / 0.8));
  const arco = Math.sin(clamp(u / 0.8) * Math.PI) + Math.sin(clamp((u - 1.9) / 0.8) * Math.PI);
  const peso = liscio(clamp((u - 0.75) / 0.5)) - liscio(clamp((u - 1.55) / 0.35));
  return {
    posa: { avanti: 74 * va, gradino: Math.max(0, alto * va - cede * peso), zampaAlta: 0.55 * Math.max(0, arco), testaPitch: 0.16 * va + 0.05 * peso, gy: 0.7 * va },
    peso,
  };
}

/**
 * Esce dal fango a fatica, un fianco alla volta: due strappi, uno per lato, e in mezzo riprende fiato.
 * `affonda` è quanto ci sta dentro all'inizio (px di `acqua`) e `resta` quanto alla fine. Vuole `nellAcqua` per la y.
 */
export function esce(t: number, { da, durata = 4, affonda = 150, resta = 0 }: { da: number; durata?: number; affonda?: number; resta?: number }): Pick<PosaRocco, "acqua" | "spinta" | "testaPitch" | "pianta" | "fango"> {
  const u = clamp((t - da) / durata);
  const strappo = (a: number, b: number) => liscio(clamp((u - a) / (b - a)));
  const [uno, due] = [strappo(0.08, 0.4), strappo(0.58, 0.92)];
  const sforzo = Math.sin(uno * Math.PI) + Math.sin(due * Math.PI);
  return {
    acqua: lerp(affonda, resta, 0.55 * uno + 0.45 * due),
    // prima pesa di qua e tira su di là, poi il contrario
    spinta: 1.1 * (Math.sin(uno * Math.PI) - Math.sin(due * Math.PI)),
    testaPitch: 0.24 + 0.2 * sforzo - 0.12 * due,
    pianta: 0.8 * (1 - 0.5 * due),
    fango: 1,
  };
}

/** Dove metterlo (la y dell'attore) perché il pelo dell'acqua gli resti fermo mentre sale o scende `acqua`. */
export const nellAcqua = (pelo: number, posa: PosaRocco, scala = 1): number => pelo + (posa.acqua ?? 0) * SCALA * scala;

/** L'ombra a terra sotto di lui, giusta per come è girato. */
export const ombraSotto = (x: number, y: number, yaw = -0.85, scala = 1, forza = 0.6): OmbraATerra[] => {
  const lungo = lerp(230, 430, Math.abs(Math.sin(yaw))) * scala;
  return [
    { x: x + 10 * scala, y: y + 18 * scala, a: lungo, b: 54 * scala, forza },
    { x: x + 10 * scala, y: y + 10 * scala, a: lungo * 0.72, b: 30 * scala, forza: forza * 0.8 },
  ];
};
