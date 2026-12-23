// Come stanno per terra quelli che camminano di più in ep09-ep12: un'ombra sotto ogni zampa, ferme e in cammino.
import { luogo } from "../../luoghi/aperto_via/index";
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { FALCATA_BUE } from "../bue/index";
import { FALCATA_BUFALO } from "../bufalo/index";
import { FALCATA_MASTINO } from "../mastino/index";
import { FALCATA_MERCANTE } from "../mercante/index";
import { passoDi } from "../montanaro/posa";
import { FALCATA_MULO } from "../mulo/index";
import { FALCATA_ZOLLA } from "./index";

const X = 700;
const a = (chi: string, x: number, posa: object): Attore => ({ chi, x: X + x, y: luogo.terra(X + x), posa: posa as Attore["posa"] });
/** Uno che va: di profilo, o di tre quarti (allora la strada a schermo si accorcia). */
const va = (chi: string, x: number, t: number, falcata: number, yaw: number, posa: object = {}): Attore => a(chi, x + 130 * t * Math.sin(yaw), { yaw, passo: passoDi(130 * t, falcata), ...posa });
export const prova: Prova = {
  durata: 15,
  regia: {
    luogo: "aperto_via",
    peso: true,
    tagli: [3, 6, 9, 12, 15].map((fino) => ({ fino, primoPiano: false })),
    camera: ({ t }) => ({ x: X + 900, y: luogo.terra(X + 900) - 330, z: t < 6 ? 0.8 : t < 12 ? 0.72 : 1.1 }),
    luce: () => LUCI.giorno,
    attori: ({ t }) => {
      const u = t % 3;
      if (t < 3) return [a("zolla", 350, { yaw: 0.95 }), a("zolla", 1450, { yaw: -0.95, zoccoloA: [52, -30, 130], zoccoloSu: Math.min(1, u / 2) })];
      if (t < 6) return [va("zolla", 250, u, FALCATA_ZOLLA, 0.95), va("zolla", 1100, u, FALCATA_ZOLLA, 1.4)];
      if (t < 9) return [va("bufalo", 0, u, FALCATA_BUFALO, 1.3), va("bue", 700, u, FALCATA_BUE, 1.3), a("bufalo", 1650, { yaw: -0.7, accucciato: Math.min(1, u / 2) })];
      if (t < 12) return [va("mercante", 0, u, FALCATA_MERCANTE, 1.3), va("mulo", 650, u, FALCATA_MULO, 1.3), va("mastino", 1200, u, FALCATA_MASTINO, 1.3)];
      return [a("mastino", 350, { seme: 1, ritta: 1, yaw: 0.5 }), a("orso", 800, { yaw: -0.3 }), { ...va("bissa", 1080, u, 1, 1.3, { striscia: 1, onda: (130 * u) / 60 }) }, a("aspide", 1530, { yaw: -0.4 })];
    },
  },
};
