// La lastra del palazzo da vicino: liscia come acqua ferma (ep10 s18). I segni li fa uscire l'inserto `capovolta`.
import type { Luogo } from "../../motore/contratti";
import { LATO, quadro } from "../anguicorte/comune/capovolta";
import { aria } from "../../attrezzi/mondo/tempesta";

export { LATO } from "../anguicorte/comune/capovolta";
export const luogo: Luogo = {
  id: "anguicorte_lastra",
  misura: { w: LATO, h: LATO, cx: LATO / 2, cy: LATO / 2, z0: 0.8, zMin: 0.6 },
  terra: () => LATO / 2,
  strati: [{ id: "pietra", p: 1, dipingi: (l) => quadro("lastra", l) }],
  aria,
};
