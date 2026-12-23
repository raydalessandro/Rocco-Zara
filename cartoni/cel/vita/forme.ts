// cartoni/cel/vita/forme.ts — come sono fatti, visti da lontano, chi cammina e chi vola. Solo dati: arrivano agli
// inserti dentro il fotogramma, così una specie in più non fa rigirare le scene che non la usano.

/** Chi cammina: misure per una figura di circa 100 di lunghezza. */
export interface Forma {
  /** quanto è alta alla spalla, lunga e spessa */
  alta: number;
  lunga: number;
  spessa: number;
  testa: number;
  /** quanto sta su la testa, sopra la schiena (in teste) */
  collo: number;
  /** la coda: dove arriva (x, y) e quanto è grossa */
  coda: readonly [number, number, number];
  pelo: string;
  scuro: string;
  chiaro: string;
  orecchie: "ciuffi" | "tonde";
  /** corna all'indietro, di questo colore */
  corna?: string;
}
export const FORME = {
  lince: { alta: 74, lunga: 84, spessa: 34, testa: 17, collo: 1.25, coda: [-14, -8, 9], pelo: "#a87c4c", scuro: "#6f5036", chiaro: "#e6d3b4", orecchie: "ciuffi" },
  lontra: { alta: 44, lunga: 92, spessa: 32, testa: 15, collo: 0.7, coda: [-52, 14, 15], pelo: "#7d5638", scuro: "#54392a", chiaro: "#b79a7c", orecchie: "tonde" },
  leonessa: { alta: 78, lunga: 96, spessa: 38, testa: 18, collo: 0.95, coda: [-46, 26, 7], pelo: "#c1935a", scuro: "#8f6a3e", chiaro: "#ecd9b4", orecchie: "tonde" },
  capriolo: { alta: 84, lunga: 72, spessa: 28, testa: 13, collo: 2.3, coda: [-5, 3, 8], pelo: "#a9713f", scuro: "#74502f", chiaro: "#ead7ba", orecchie: "ciuffi" },
  stambecco: { alta: 78, lunga: 84, spessa: 38, testa: 15, collo: 1.6, coda: [-6, 4, 7], pelo: "#8d7a66", scuro: "#5d5046", chiaro: "#d9cdbb", orecchie: "tonde", corna: "#5a4a3c" },
  bue: { alta: 84, lunga: 122, spessa: 56, testa: 21, collo: 0.35, coda: [-14, 40, 6], pelo: "#a9a69c", scuro: "#6f6b64", chiaro: "#d8d2c4", orecchie: "tonde", corna: "#e2d6bd" },
} as const satisfies Record<string, Forma>;
export type Specie = keyof typeof FORME;

/** Chi vola: i colori, e se è uno grande (collo e zampe si vedono) o piccolo. */
export interface Piume {
  grande: boolean;
  corpo: string;
  ala: string;
  becco: string;
  /** colpi d'ala: radianti al secondo */
  ritmo: number;
}
export const VOLI = {
  airone: { grande: true, corpo: "#8e97a3", ala: "#4c5666", becco: "#b98f4c", ritmo: 4.4, va: 46, s: 1.1 },
  piccoli: { grande: false, corpo: "#6d6a68", ala: "#4a5058", becco: "#4a5058", ritmo: 11, va: 62, s: 0.75 },
  gracchi: { grande: false, corpo: "#33363e", ala: "#23262d", becco: "#d9a93c", ritmo: 7.5, va: 52, s: 1.05 },
  cicogne: { grande: true, corpo: "#eceae2", ala: "#3d3f47", becco: "#b8593a", ritmo: 4, va: 40, s: 1.05 },
} as const satisfies Record<string, Piume & { va: number; s: number }>;
export type Volo = keyof typeof VOLI;
