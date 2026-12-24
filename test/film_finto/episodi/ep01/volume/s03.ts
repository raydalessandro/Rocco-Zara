import type { Regia } from "../../../../../cartoni/cel/motore/contratti";
import { LUCI } from "../../../../../cartoni/cel/motore/luci";
import { campo, giroLento, soggetto } from "../../../../../cartoni/cel/set/mosse";
import { proietta } from "../../../../../cartoni/cel/set/proietta";
import { set as diPalla } from "../../../cel/cast/palla/set";

// la camera le gira attorno: per questo sta in volume/
const GIRO = giroLento(campo("quiete", [soggetto(diPalla, [0, 0])]), 60);

export const regia: Regia = proietta({
  luogo: "cortile",
  corpi: { palla: diPalla },
  tagli: [{ fino: 99 }],
  luce: () => LUCI.giorno,
  sole: { giro: 2, lunga: 0.8, forza: 0.4 },
  obiettivo: (i) => GIRO.a(i.taglio.u),
  attori: () => [{ chi: "palla", x: 0, y: 0, posa: { yaw: 0 } }],
});
