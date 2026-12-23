// Il fiato della crepa, da mettere dove serve (ep10 s21: tra le dita di Rocco). È lo stesso fumo dei luoghi di
// Anguicorte: aria tiepida nel freddo, non brilla. (x, y) è da dove esce; `forza` 0…1 lo fa cominciare piano.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { clamp } from "../motore/numeri";
import { fumo } from "../luoghi/anguicorte/comune/fumo";

export interface DatiFiloFumo {
  x: number;
  y: number;
  alto?: number;
  largo?: number;
  forza?: number;
}
function filoFumo(pn: Penna, { x, y, alto = 420, largo = 40, forza = 1 }: DatiFiloFumo, f: Fotogramma): void {
  const k = clamp(forza);
  // un poco più fitto che nei luoghi, perché qui è piccolo e davanti a una zampa chiara; all'inizio è anche più basso: cresce, non si accende
  if (k > 0.005) fumo(pn, f, { x, y, alto: alto * (0.35 + 0.65 * k), largo: largo * (0.6 + 0.4 * k), seme: 6331, forza: k * 1.7 });
}
export const inserto: Inserto<DatiFiloFumo> = { id: "filo_fumo", disegna: filoFumo };
