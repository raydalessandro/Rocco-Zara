// Tutti quelli con gli zoccoli: in fila accanto a Rocco e Zara, poi ognuno tutto intorno, e il passo.
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";

const p = (chi: string, x: number, posa: object = {}): Attore => ({ chi, x, y: 1180, posa: posa as Attore["posa"] });
const CHI: readonly [string, object, object][] = [
  ["montanaro", {}, { conta: 4, yaw: 0.9 }],
  ["stambecco", {}, { yaw: 0.4, triste: 1 }],
  ["mulo", {}, { yaw: 1.2, basto: 2 }],
  ["mulo", { seme: 2, basto: 3 }, { yaw: 1.0, basto: 0, seme: 0 }],
  ["giurato", { seme: 1 }, { yaw: 1.3, spinge: 1 }],
  ["giurato", { giovane: 1, polsi: 6, seme: 2 }, { yaw: 0.7, accucciato: 1 }],
];
export const prova: Prova = {
  durata: 1 + CHI.length * 2,
  regia: {
    luogo: "rive_basse",
    tagli: [{ fino: 1, fuoco: "figure", primoPiano: false }, ...CHI.flatMap((_, n) => [2, 3].map((k) => ({ fino: n * 2 + k, fuoco: "figure" as const, primoPiano: false })))],
    camera: (i) => (i.t < 1 ? { x: 1350, y: 900, z: 0.7 } : { x: 1200, y: 940, z: 0.98 }),
    luce: () => LUCI.giorno,
    attori: (i) => {
      if (i.t < 1) return [p("rocco", 150, { yaw: 0.6 }), p("mulo", 760, { yaw: 0.7 }), p("montanaro", 1240, { yaw: 0.6 }), p("zara", 1580, { yaw: 0.3 }), p("giurato", 1850, { yaw: -0.5 }), p("giurato", 2150, { yaw: -0.5, giovane: 1, polsi: 6 }), p("stambecco", 2450, { yaw: -0.8 })];
      const [chi, o, q] = CHI[Math.min(CHI.length - 1, Math.floor((i.t - 1) / 2))];
      return Math.floor(i.t - 1) % 2 === 0
        ? [p(chi, 500, { ...o, yaw: 0 }), p(chi, 1100, { ...o, yaw: 0.8, bocca: 0.6 }), p(chi, 1750, { ...o, yaw: 2.6, testaYaw: 2.4 })]
        : [p(chi, 500, { ...o, yaw: 1.35, passo: 1.2 }), p(chi, 1150, { ...o, ...q }), p(chi, 1800, { ...o, yaw: -1.4, collo: -1 })];
    },
  },
};
