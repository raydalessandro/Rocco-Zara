// Quello che le scene di ep08 hanno in comune: i colori, e la gente della
// Conca che sta o cammina in fila, ognuno col suo passo. Gli attrezzi delle parole (`dice`, `da`) sono quelli di ep07.
import { FALCATA_GIURATO } from "../../../cel/cast/giurato/index";
import { FALCATA_MONTANARO } from "../../../cel/cast/montanaro/index";
import { passoDi as passoZoccoli } from "../../../cel/cast/montanaro/posa";
import { passoDi } from "../../../cel/cast/orso/posa";
import { FALCATA_RICCIO } from "../../../cel/cast/riccio/index";
import { FALCATA_STAMBECCO } from "../../../cel/cast/stambecco/index";
import { FALCATA_TASSO } from "../../../cel/cast/tasso/gesti";
import type { Attore, Istante } from "../../../cel/motore/contratti";
import { colori, sta } from "../../ep07/cel/comune";

export { alPasso, da, dice, rocco, sta, tra, va, zara } from "../../ep07/cel/comune";

/** Fondale e luce di ogni scena vengono dalla mappa dei colori del film. */
const FILM_INTERO = colori("ep08", 1);
/** I colori del film, con l'alone del sole abbassato: sta sopra alle figure, e a piena forza sbiadisce chi ci siede sotto. */
export const FILM = (scena: string) => {
  const { luce, ...resto } = FILM_INTERO(scena);
  return { ...resto, luce: (i: Istante) => { const l = luce(i); return { ...l, alone: { ...l.alone, forza: 0.4 * l.alone.forza } }; } };
};

// ---------------------------------------------------------------- la gente --
const PASSI = {
  giurato: (d: number) => passoZoccoli(d, FALCATA_GIURATO),
  stambecco: (d: number) => passoZoccoli(d, FALCATA_STAMBECCO),
  camoscio: (d: number) => passoZoccoli(d, FALCATA_GIURATO),
  montanaro: (d: number) => passoZoccoli(d, FALCATA_MONTANARO),
  tasso: (d: number) => passoDi(d, FALCATA_TASSO),
  capocava: (d: number) => passoDi(d, FALCATA_TASSO),
  riccio: (d: number) => passoDi(d, FALCATA_RICCIO),
};
export type Gente = keyof typeof PASSI;
/** Tozzi: per andare si mettono a quattro zampe. */
const TOZZI: readonly Gente[] = ["tasso", "capocava", "riccio"];

/** Uno della fila: `d` la strada fatta (0 = fermo), `vivo` 0…1 quanto è pieno il passo. Va verso `verso`. */
export const uno = (i: Istante, chi: Gente, seme: number, x: number, y: number, d: number, vivo: number, posa: object = {}, altro: Partial<Attore> & { bocca?: string } = {}): Attore => {
  const verso = (altro.scala ?? 1) || 1;
  return sta(i, chi, seme, x, y, {
    yaw: 1.25, testaYaw: 1.1, seme, passo: PASSI[chi](d / verso + seme * 60), ampiezza: vivo,
    ...(TOZZI.includes(chi) ? { ritta: 1 - vivo, ...(chi === "riccio" && seme === 0 ? { capo: 1 } : {}) } : {}),
    ...posa,
  }, { bocca: "", ...altro });
};

/** Il posto del litigio, con la pietra vuota in mezzo ai due. */
export const LITE = { zara: 1100, rocco: 2140, y: 1330 } as const;

/** Il quadro della porta col solco: vuoto in s03, col doppio passo in s25. */
export const PORTA = { da: [2300, 905, 0.68], a: [2300, 915, 0.71] } as const;
