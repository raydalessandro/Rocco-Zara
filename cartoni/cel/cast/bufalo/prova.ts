// Gli animali di ep09-ep12: in fila accanto a Rocco e Zara, poi tutto intorno e coi loro gesti.
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";

const p = (chi: string, x: number, posa: object = {}): Attore => ({ chi, x, y: 1180, posa: posa as Attore["posa"] });
const CHI: readonly [string, object, object][] = [
  ["bufalo", {}, { yaw: 0.6, accucciato: 1 }],
  ["bue", {}, { yaw: 0.8, biscia: 1 }],
  ["mercante", {}, { yaw: -0.8, carico: 0, bocca: 0.6 }],
  ["zolla", {}, { yaw: 0.7, proboscide: [-60, -60, 230], zoccoloA: [-52, -40, 150] }],
  ["mastino", {}, { yaw: 1.2, carica: 1, passo: 2 }],
  ["mastino", { seme: 1 }, { yaw: 0.5, ritta: 1 }],
  ["bissa", {}, { yaw: 1.3, striscia: 1, alzata: 0.7 }],
  ["aspide", {}, { yaw: 0.5, corte: 1 }],
];
export const prova: Prova = {
  durata: 3 + CHI.length * 2,
  regia: {
    luogo: "rive_basse",
    tagli: [1, 2, 3, ...CHI.flatMap((_, n) => [n * 2 + 4, n * 2 + 5])].map((fino) => ({ fino, fuoco: "figure" as const, primoPiano: false })),
    camera: (i) => (i.t < 3 ? { x: 1350, y: 860, z: 0.62 } : { x: 1200, y: 940, z: Math.floor((i.t - 3) / 2) >= 6 ? 1.3 : Math.floor((i.t - 3) / 2) === 3 ? 0.62 : 0.84 }),
    luce: () => LUCI.giorno,
    attori: (i) => {
      if (i.t < 1) return [p("rocco", 200, { yaw: 0.6 }), p("zolla", 1050, { yaw: 0.6 }), p("zara", 1720, { yaw: -0.3 }), p("mercante", 2200, { yaw: -0.6 })];
      if (i.t < 2) return [p("rocco", 250, { yaw: 0.6 }), p("bufalo", 1000, { yaw: -0.6 }), p("zara", 1420, { yaw: 0.3 }), p("mastino", 1850, { yaw: -0.4 }), p("bue", 2400, { yaw: -0.7, seme: 2 })];
      if (i.t < 3) return [p("bufalo", 450, { cucciolo: 1, yaw: 0.6 }), p("bufalo", 1000, { yaw: 0.9, seme: 3, collo: -0.5 }), p("mulo", 1600, { yaw: 1.2, basto: 0, inchino: 1 }), p("mastino", 2100, { seme: 2, yaw: -0.4 }), p("biscia", 2400, { corte: 2, yaw: -0.4 })];
      const [chi, o, q] = CHI[Math.min(CHI.length - 1, Math.floor((i.t - 3) / 2))];
      const l = chi === "zolla" ? 950 : 620;
      return Math.floor(i.t - 3) % 2 === 0
        ? [p(chi, 1200 - l, { ...o, yaw: 0 }), p(chi, 1200, { ...o, yaw: 0.8, bocca: 0.5 }), p(chi, 1200 + l, { ...o, yaw: 2.6, testaYaw: 2.4 })]
        : [p(chi, 1200 - l, { ...o, yaw: 1.35, passo: 1.2 }), p(chi === "aspide" ? "biscia" : chi, 1200, { ...o, ...q }), p(chi, 1200 + l, { ...o, yaw: -1.3, collo: -0.5 })];
    },
  },
};
