// Quello che le scene di ep07 (e di ep08) hanno in comune: le luci del gelo e delle torce, come sta ognuno quando non fa
// niente, l'acqua nella breccia attorno a Rocco agganciato, la gente dell'argine al lavoro.
//
// I gesti si agganciano alle parole (`dice`): quando una voce cambia, la recitazione la segue. Di fissi ci sono solo gli
// stacchi (`tagli`). Le ciglia le batte `recita`.

import { passoDi as passoZoccoli } from "../../../cel/cast/montanaro/posa";
import { FALCATA_MULO } from "../../../cel/cast/mulo/index";
import { POSE, colPunto, fermo } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { PosaZara } from "../../../cel/cast/zara/posa";
import { BRECCIA, INCASTRO } from "../../../cel/luoghi/argine";
import type { Attore, Istante, Luce, PosaBase, Regia } from "../../../cel/motore/contratti";
import { lerp, ondeggia, rampa } from "../../../cel/motore/numeri";
import { quando } from "../../../cel/recitazione/index";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { alPasso, va } from "../../ep03/cel/comune";

export { alPasso, va };

// ------------------------------------------------------------------- luci --
/** L'alone del sole sta sopra alle figure: a piena forza sbiadisce chi ci sta sotto. */
const alonePiano = (l: Luce): Luce => ({ ...l, alone: { ...l.alone, forza: 0.4 * l.alone.forza } });
/**
 * Fondale e luce di una scena, dalla mappa dei colori del film (docs/COLORI_FILM.md). `cielo`: la versione dipinta.
 * Le zampe le posa il motore (docs/PESO.md).
 */
export const colori = (ep: string, cielo: number) => (scena: string) =>
  ({ fondale: fondaleFilm(ep, scena), luce: (i: Istante) => alonePiano(luceFilm(ep, scena, i.t / i.durata)), cielo, peso: true, terreno: true }) satisfies Partial<Regia>;
export const FILM = colori("ep07", 4);

// --------------------------------------------------------------- le parole --
/** A che secondo della scena arriva una parola. */
export const dice = (i: Istante, parola: string, volta = 0): number => quando(i.battute, parola, volta);
/** Da 0 a 1 in `dura` secondi, da quella parola (`dopo` sposta). */
export const da = (i: Istante, parola: string, dopo = 0, dura = 1): number => {
  const a = dice(i, parola) + dopo;
  return rampa(i.t, a, a + dura);
};

// --------------------------------------------------------------- chi c'è --
/** Uno qualunque: respira e muove le orecchie a tempo suo. `bocca`: chi parla nel copione (se non è `chi`). */
export const sta = (i: Istante, chi: string, seme: number, x: number, y: number, posa: object = {}, altro: Partial<Attore> & { bocca?: string } = {}): Attore => {
  const { bocca = chi, ...resto } = altro;
  return {
    chi, x, y,
    posa: {
      resp: Math.sin(i.mondo * 1.9 + seme * 1.7),
      testaRoll: ondeggia(i.mondo * 0.5, seme) * 0.02,
      orecchie: [ondeggia(i.mondo * 0.9, seme) * 0.08, ondeggia(i.mondo, seme + 5) * 0.08],
      ...(bocca ? { bocca: i.bocca(bocca) } : {}),
      ...posa,
    } as PosaBase,
    ...resto,
  };
};
export const zara = (i: Istante, x: number, y: number, posa: PosaZara, altro: Partial<Attore> = {}): Attore =>
  sta(i, "zara", 7, x, y, { yaw: 0.6, testaYaw: 0.55, pup: 0.5, sorriso: 0, ...posa }, altro);
export const rocco = (i: Istante, x: number, y: number, posa: PosaRocco, altro: Partial<Attore> = {}): Attore => ({
  chi: "rocco", x, y, posa: { ...fermo(i.mondo), bocca: i.bocca("rocco"), sorriso: 0.1, pup: 0.52, ...posa }, bordo: 0.95, ...altro,
});

/** Un mulo che va: `d` pixel di strada, verso destra o verso sinistra. */
export const mulo = (i: Istante, seme: number, x: number, y: number, d: number, vivo: number, posa: object = {}, altro: Partial<Attore> & { bocca?: string } = {}): Attore =>
  sta(i, "mulo", seme + 11, x, y, { yaw: 1.3, basto: 3, seme, passo: passoZoccoli(d, FALCATA_MULO), ampiezza: vivo, ...posa }, { bocca: seme ? "" : "mulo", ...altro });

// ------------------------------------------------------------ nella breccia --
/** Dove sta la base del corno agganciato (tutto dentro l'incastro). */
export const PRESA = { x: INCASTRO.x - 22, y: INCASTRO.y + 12 } as const;
/** Le zampe nel fondo: l'acqua gli arriva dove passa la soglia della breccia. */
export const ACQUA = (colPunto(INCASTRO, POSE.aggancia, "base").y - BRECCIA.soglia) / 1.65 + 14;
/** Rocco agganciato, che regge. `via` 0…1: il corno che slitta d'un dito. */
export const agganciato = (i: Istante, posa: PosaRocco = {}, via = 0, altro: Partial<Attore> = {}): Attore => {
  const p: PosaRocco = {
    ...POSE.aggancia, bocca: i.bocca("rocco"), resp: Math.sin(i.mondo * 2.6), trema: 0.35,
    acqua: ACQUA + 4 * ondeggia(i.mondo * 1.2, 4), corrente: 0.8 + 0.2 * ondeggia(i.mondo * 1.5, 2), ...posa,
  };
  return { chi: "rocco", ...colPunto({ x: PRESA.x + 24 * via, y: PRESA.y + 6 * via }, { ...p, trema: 0, resp: 0 }, "base"), posa: p, bordo: 0.95, appoggia: false, ...altro };
};

/** Le corde: tesa da ognuno fino a lui. */
export const funi = (tratti: readonly (readonly [number, number, number, number])[], tesa = 1, piano: "dietro" | "davanti" = "davanti") => ({ tipo: "funi", piano, dati: { tratti, tesa } }) as const;

/** Una cinghia di corda: dalla schiena alla pancia, tonda come il fianco. */
const cinghia = (x0: number, y0: number, x1: number, y1: number, tonda: number) => {
  const p = (u: number): [number, number] => [lerp(x0, x1, u) + tonda * 4 * u * (1 - u), lerp(y0, y1, u)];
  const tratto = (a: number, b: number): [number, number, number, number] => [...p(a), ...p(b)];
  return [funi([tratto(0, 0.17), tratto(0.17, 0.34)]), funi([tratto(0.34, 0.5), tratto(0.5, 0.66)]), funi([tratto(0.66, 0.83), tratto(0.83, 1)])];
};
/** Le due cinghie attorno a Rocco agganciato. Chi tira è legato qui, dietro di lui. */
export const imbraco = () => [...cinghia(3108, 653, 3152, 1056, 34), ...cinghia(3388, 674, 3350, 1043, 34)];

/** Uno che tira una corda all'indietro: il corpo va e viene. */
export const tira = (t: number, seme: number, passo = 1.1): number => 0.5 + 0.5 * Math.sin(t * passo * 2 + seme * 0.9);
export const tra = (a: number, b: number, u: number) => lerp(a, b, u);
