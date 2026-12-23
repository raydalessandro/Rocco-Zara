// Artiglio, i gracchi e la biscia: posati, in volo, tutto intorno.
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { battito } from "../cecca/ali";

const p = (chi: string, x: number, posa: object = {}, y = 1180): Attore => ({ chi, x, y, posa: posa as Attore["posa"] });
const V = { busto: 1, ali: 1, raccolte: 1 };
export const prova: Prova = {
  durata: 9,
  regia: {
    luogo: "rive_basse",
    tagli: [{ fino: 1, fuoco: "figure", primoPiano: false }, ...[2, 3, 4, 5, 6, 7, 8, 9].map((fino) => ({ fino, fuoco: "figure" as const, primoPiano: false }))],
    camera: (i) => (i.t < 1 ? { x: 1350, y: 900, z: 0.72 } : { x: 1200, y: 1000, z: 1.3 }),
    luce: () => LUCI.giorno,
    attori: (i) => {
      const k = Math.floor(i.t);
      if (k === 0) return [p("rocco", 200, { yaw: 0.6 }), p("leonessa", 800, { yaw: 0.4 }), p("artiglio", 1250, { yaw: -0.4 }), p("zara", 1550, { yaw: 0.3 }), p("cecca", 1850, { yaw: -0.4 }), p("gracchio", 2100, { yaw: -0.4 }), p("biscia", 2400, { yaw: -0.4 })];
      if (k === 1) return [p("artiglio", 750, { yaw: 0 }), p("artiglio", 1200, { yaw: 0.8, bocca: 0.6 }), p("artiglio", 1650, { yaw: 2.7, testaYaw: 2.2 })];
      if (k === 2) return [p("artiglio", 750, { yaw: 1.4 }), p("artiglio", 1200, { yaw: -0.8, giu: 1, stringe: 1, ali: 0.7, colpo: 0.8 }), p("artiglio", 1650, { yaw: -1.4, testaYaw: -0.6 })];
      if (k === 3 || k === 4) return [p("artiglio", 850, { ...V, yaw: k === 3 ? 1.3 : 0.2, colpo: 0.9 }), p("artiglio", 1550, { ...V, yaw: k === 3 ? 1.5 : 2.6, colpo: k === 3 ? -0.6 : 0.2, punta: k === 3 ? 0 : -0.5 })];
      if (k === 5) return [p("gracchio", 700, { yaw: 0.3 }), p("gracchio", 950, { yaw: 1.3, bocca: 0.7 }), p("gracchio", 1200, { yaw: -2.5 }), p("gracchio", 1650, { ...V, yaw: 1.2, colpo: battito(i.t * 3) })];
      if (k === 6) return [p("biscia", 750, { yaw: 0, lingua: 1 }), p("biscia", 1200, { yaw: 0.8, sacca: 1, testaRoll: 0.25 }), p("biscia", 1650, { yaw: 2.7, testaYaw: 2.6 })];
      if (k === 7) return [p("biscia", 750, { yaw: 1.4, alzata: 0.1 }), p("biscia", 1200, { yaw: -0.8, bocca: 0.7, alzata: 1 }), p("biscia", 1650, { yaw: -1.4 })];
      return [p("biscia", 900, { yaw: 1.4, striscia: 1, alzata: 0.4 }, 1080), p("biscia", 1500, { yaw: -0.7, striscia: 1, alzata: 0.4, onda: 1 })];
    },
  },
};
