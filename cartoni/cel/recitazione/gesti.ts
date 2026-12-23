// cartoni/cel/recitazione/gesti.ts — i piccoli gesti del volto, per nome. Puri.
//
// Un gesto è quello che si SOMMA alla posa mentre dura: `k` è quanto è pieno (0…1, entra ed esce da
// solo), `u` a che punto è (0…1). Poco e leggibile: è per bambini piccoli, niente smorfie. Per
// aggiungerne uno basta una voce qui, con la sua riga che dice quando si usa.

import { TAU, rampa } from "../motore/numeri";

/** Quello che la recitazione può sommare a una posa. Niente corpo, niente posizione. */
export interface Volto {
  gx: number;
  gy: number;
  chiuso: number;
  strizza: number;
  /** i due sopraccigli insieme, e quanto quello vicino a noi sta più su dell'altro */
  ciglio: number;
  storto: number;
  orecchie: number;
  /** l'orecchio di sinistra (a schermo) più giù dell'altro */
  orecchioSolo: number;
  sorriso: number;
  pup: number;
  naso: number;
  testaPitch: number;
  testaRoll: number;
  testaYaw: number;
  resp: number;
}

interface Gesto {
  /** quanto dura se la regia non dice altro (secondi) */
  dura: number;
  volto(k: number, u: number): Partial<Volto>;
}

/** Va e torna una volta fra a e b. */
const colpo = (u: number, a: number, b: number): number => (u <= a || u >= b ? 0 : Math.sin((Math.PI * (u - a)) / (b - a)));

export const GESTI = {
  /** non è sicuro di aver capito bene: un sopracciglio su, gli occhi si stringono */
  dubbio: { dura: 1.6, volto: (k) => ({ ciglio: 0.1 * k, storto: 0.85 * k, strizza: 0.45 * k, testaRoll: -0.1 * k, testaPitch: -0.03 * k, orecchioSolo: 0.5 * k, sorriso: -0.4 * k }) },
  /** cerca le parole: lo sguardo scappa di lato e torna */
  esita: { dura: 1.3, volto: (k, u) => ({ gx: 0.95 * colpo(u, 0.05, 0.75), gy: 0.35 * colpo(u, 0.05, 0.75), ciglio: 0.5 * k, sorriso: -0.25 * k, testaPitch: 0.05 * k, orecchie: 0.12 * k }) },
  /** ha capito: gli occhi si aprono, poi un piccolo sì */
  capisce: { dura: 1.4, volto: (k, u) => ({ ciglio: 0.9 * k, pup: 0.08 * k, orecchie: -0.2 * k, sorriso: 0.3 * k, testaPitch: 0.13 * colpo(u, 0.4, 0.8) - 0.05 * k }) },
  /** si vergogna un poco: giù gli occhi e le orecchie, e un'occhiata da sotto per vedere se è andata bene */
  imbarazzo: { dura: 2, volto: (k, u) => ({ gy: 0.7 * k * (1 - colpo(u, 0.45, 0.9)), ciglio: 0.6 * k, orecchie: 0.45 * k, strizza: 0.35 * k, testaPitch: 0.08 * k, sorriso: -0.1 * k }) },
  /** gli scalda il cuore: occhi morbidi, la testa si piega */
  tenerezza: { dura: 2.2, volto: (k) => ({ strizza: 0.55 * k, ciglio: 0.5 * k, testaRoll: 0.11 * k, sorriso: 0.45 * k, pup: 0.1 * k, orecchie: 0.12 * k }) },
  /** passato lo spavento: butta fuori l'aria, le orecchie tornano */
  sollievo: { dura: 1.8, volto: (k, u) => ({ resp: 1.8 * colpo(u, 0, 0.35) - 1.8 * colpo(u, 0.35, 1), chiuso: 0.35 * colpo(u, 0.3, 0.7), ciglio: 0.5 * k, sorriso: 0.4 * k, orecchie: 0.2 * k, testaPitch: 0.09 * colpo(u, 0.3, 1) - 0.04 * colpo(u, 0, 0.35) }) },
  /** si dà un contegno: mento su, palpebre a metà */
  fierezza: { dura: 1.8, volto: (k) => ({ testaPitch: -0.11 * k, ciglio: 0.55 * k, strizza: 0.3 * k, orecchie: -0.2 * k, sorriso: 0.15 * k }) },
  /** sente un odore: il naso freme tre volte */
  annusa: { dura: 1.2, volto: (k, u) => ({ naso: k * Math.max(0, Math.sin(u * TAU * 3)), testaPitch: -0.09 * k, chiuso: 0.15 * k, gy: -0.15 * k }) },
  /** ha sentito qualcosa: tutto si ferma, occhi e orecchie su */
  allerta: { dura: 1.4, volto: (k) => ({ ciglio: k, orecchie: -0.25 * k, pup: -0.1 * k, resp: 1.2 * k, testaPitch: -0.07 * k }) },
  /** una cosa lo punge, e la tiene per sé: abbassa lo sguardo, la bocca si stringe, poi torna */
  malinconia: { dura: 2.6, volto: (k) => ({ gy: 0.65 * k, chiuso: 0.12 * k, ciglio: 0.7 * k, sorriso: -0.4 * k, orecchie: 0.4 * k, testaPitch: 0.09 * k, resp: 0.6 * k }) },
} satisfies Record<string, Gesto>;

export type NomeGesto = keyof typeof GESTI;

/** Quello che un gesto somma dopo `s` secondi dal suo inizio; null quando non c'è. */
export function gesto(nome: NomeGesto, s: number, dura: number = GESTI[nome].dura): Partial<Volto> | null {
  if (s <= 0 || s >= dura) return null;
  const entra = Math.min(0.35, dura * 0.3);
  const k = rampa(s, 0, entra) * (1 - rampa(s, dura - Math.min(0.7, dura * 0.4), dura));
  return GESTI[nome].volto(k, s / dura);
}
