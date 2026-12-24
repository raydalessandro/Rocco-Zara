// cartoni/cel/set/lume.ts — un fuoco sul set: dove sta, fin dove arriva, di che colore è la notte attorno. Puro.
//
// I luoghi col lume si dipingono coi colori del giorno: la notte e il caldo li mette questo, moltiplicando.
import { clamp } from "../motore/numeri";

type Tre = readonly [number, number, number];
export interface Lume {
  x: number;
  z: number;
  /** da che altezza fa le ombre: più alta, più sono corte */
  alta: number;
  /** oltre è buio */
  raggio: number;
  /** 1 il fuoco pieno, 0 spento */
  forza: number;
  /** per quanto si moltiplica un colore dove il fuoco non arriva, e che cosa ci si aggiunge accanto a lui */
  buio: Tre;
  caldo: Tre;
  /** il bordo acceso delle figure */
  filo: string;
}
/** Quanta luce del fuoco arriva in un punto, 0…1. */
export const arriva = (l: Lume, x: number, z: number): number => l.forza * Math.pow(clamp(1 - Math.hypot(x - l.x, z - l.z) / l.raggio), 1.3);
/** Per quanto si moltiplica un colore con `e` di luce. */
export const tinge = ({ buio, caldo }: Lume, e: number): number[] => buio.map((b, j) => b + caldo[j] * e);
