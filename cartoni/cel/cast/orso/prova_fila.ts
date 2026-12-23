// I tozzi in fila: per le misure, accanto a Rocco e Zara, e poi uno per uno tutto intorno.
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";

const p = (chi: string, x: number, posa: object = {}): Attore => ({ chi, x, y: 1180, posa: posa as Attore["posa"] });
const CHI: readonly [string, object][] = [["tasso", {}], ["capocava", {}], ["riccio", { capo: 1 }], ["riccio", { seme: 3, corda: 1 }], ["sorcio", {}], ["fagotto", {}]];
export const prova: Prova = {
  durata: 13,
  regia: {
    luogo: "rive_basse",
    tagli: [{ fino: 1, fuoco: "figure", primoPiano: false }, ...CHI.flatMap((_, n) => [2, 3].map((k) => ({ fino: n * 2 + k, fuoco: "figure" as const, primoPiano: false })))],
    camera: (i) => (i.t < 1 ? { x: 1350, y: 900, z: 0.72 } : { x: 1200, y: 1050, z: 1.75 }),
    luce: () => LUCI.giorno,
    attori: (i) => {
      if (i.t < 1) return [p("rocco", 200, { yaw: 0.6 }), p("orso", 700, { yaw: 0.4, fascia: 1 }), p("zara", 1080, { yaw: 0.3 }), p("tasso", 1370, { yaw: -0.3 }), p("capocava", 1650, { yaw: -0.3 }), p("riccio", 1880, { capo: 1, yaw: -0.3 }), p("riccio", 2070, { seme: 2, yaw: -0.4 }), p("sorcio", 2260, { yaw: -0.4 }), p("fagotto", 2470, { yaw: -0.4 })];
      const [chi, o] = CHI[Math.min(CHI.length - 1, Math.floor((i.t - 1) / 2))];
      return Math.floor(i.t - 1) % 2 === 0
        ? [p(chi, 850, { ...o, yaw: 0 }), p(chi, 1200, { ...o, yaw: 0.8, bocca: 0.6 }), p(chi, 1550, { ...o, yaw: 2.7, testaYaw: 2.7 })]
        : [p(chi, 850, { ...o, yaw: 1.4, ritta: 0, passo: 1.2 }), p(chi, 1200, { ...o, yaw: -0.6, ritta: 0 }), p(chi, 1550, { ...o, yaw: -1.4 })];
    },
  },
};
