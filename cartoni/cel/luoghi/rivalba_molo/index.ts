// Il molo basso di Rivalba, dov'è ormeggiata la barca di Brénta: la sera in fondo alle assi
// calde, la notte del «tec», il mattino dei due riflessi (ep03).

import type { Luogo } from "../../motore/contratti";
import { fondoDelLago } from "../vespro/comune/base";
import { citta, colleDelleCoppelle } from "../vespro/comune/citta";
import { MH, MOLO, MOLO_MISURA, MW, creaMolo } from "../vespro/comune/molo";

export { MOLO };
/** Dove galleggia la barca. */
export const ACQUA = MOLO.acqua;

const LUNA = { x: 1900, y: 380, r: 50 };

export const luogo: Luogo = creaMolo({
  id: "rivalba_molo",
  luna: LUNA.x,
  fondo: [
    ...fondoDelLago({ misura: MOLO_MISURA, w: MW, h: MH, or: 800, seme: 7, nubi: 7, luna: LUNA }),
    colleDelleCoppelle({ w: MW, h: MH, p: 0.34, x: 3350, y: 880, alto: 430 }),
    citta({ w: MW, h: MH, p: 0.56, y: 985, seme: 1021, case_: [[620, 260], [1060, 290], [1480, 240], [3050, 270], [3500, 300], [3980, 260], [4420, 290]], boschi: [[3700, 5600, 260]] }),
  ],
});
