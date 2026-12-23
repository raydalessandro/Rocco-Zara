// Il fumo dei carbonai che sale dai boschi, lontano (docs/VITA.md). Lo stesso fumo di Anguicorte, più quieto.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { fumo } from "../luoghi/anguicorte/comune/fumo";

export interface DatiVitaFumo {
  x: number;
  y: number;
  alto: number;
  seme: number;
  forza: number;
}
const disegna = (pn: Penna, d: DatiVitaFumo, f: Fotogramma): void => fumo(pn, f, { x: d.x, y: d.y, alto: d.alto, largo: d.alto * 0.17, seme: d.seme, forza: d.forza * 1.7 });
export const inserto: Inserto<DatiVitaFumo> = { id: "vita_fumo", disegna };
