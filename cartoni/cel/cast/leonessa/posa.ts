// Quello che i grandi felini (la Leonessa, Toraki) sanno fare in più. Le posture, il passo e i gesti di
// base sono quelli di Zara (stesso scheletro): seduta senza niente, `inPiedi`, `passo`, `corsa`, `annoda` e `giro`, `collo`…
import { type PosaZara, passoZara } from "../zara/posa";

/** Un punto del corpo: [x verso la sua sinistra, y in giù (0 = terra), z avanti]. */
export type Punto = readonly [number, number, number];

export interface PosaFelino extends Omit<PosaZara, "involto" | "posato"> {
  /** dove arriva la zampa davanti dal nostro lato: su una spalla, su un nodo. Con `zampaSu` 0…1 ci va piano */
  zampaA?: Punto;
  zampaSu?: number;
  /** malinconico, 0…1 */
  triste?: number;
  /** il cordone dei nodi della Leonessa: 1 c'è (default), 0 no */
  cordone?: number;
}

/** La fase del passo dopo `strada` pixel, come `passoZara` ma con le loro gambe. `chi`: "leonessa" o "toraki". */
export const passoFelino = (chi: keyof typeof SCALE, strada: number, corsa = 0): number => passoZara((strada * 1.5) / SCALE[chi], corsa) + 0.001;
/** Le scale dei due pupazzi: Zara è 1,5. */
export const SCALE = { leonessa: 2.05, toraki: 1.92 } as const;
