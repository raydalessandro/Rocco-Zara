// Il palo maestro steso a terra, prima che lo tirino su (ep05 s18): la stessa pelle di quello del molo.
// (x, y) è il suo mezzo, dove tocca terra; il piede sta a destra.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { dado } from "../motore/numeri";
import { MAESTRO, fusto } from "../luoghi/forterocca/comune/molo";
import { figurina, ombretta } from "../luoghi/soglia/comune/figurina";

export interface DatiPaloSteso {
  x: number;
  y: number;
  /** di suo è lungo come in piedi, 1900: circa tre Rocco */
  lunga?: number;
  seme?: number;
}
function paloSteso({ c }: Penna, { x, y, lunga = 1900, seme = 1 }: DatiPaloSteso, f: Fotogramma): void {
  const L = Math.round(lunga);
  const g = MAESTRO.g;
  for (const u of [-0.36, -0.12, 0.12, 0.36]) ombretta(c, x + u * L, y + 2, L * 0.2, 26, 0.5);
  figurina(c, f.fondale, {
    id: `palo_steso ${L} ${seme}`, w: g + 40, h: L + 30, px: g / 2 + 20, py: L / 2 + 30,
    dipingi: (k, l) => fusto(k, l, g / 2 + 20, 30, L + 30 + g * 1.4, g, dado(seme + 40)) /* il piede bagnato resta fuori dalla tela */,
  }, x, y - g / 2, 1, -Math.PI / 2);
}
export const inserto: Inserto<DatiPaloSteso> = { id: "palo_steso", disegna: paloSteso };
