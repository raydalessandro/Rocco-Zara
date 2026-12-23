// I pupazzi di ep09-ep12 che toccano Rocco: Zolla gli prende la zampa, i due cuccioli alla pozza, il Mastino lo urta.
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { clamp, lerp, liscio } from "../../motore/numeri";
import { DA_PICCOLO, POSE, dove, fermo, incassa } from "../rocco/moto";
import { puntoA } from "./index";

const Y = 1180;
const p = (chi: string, x: number, posa: object): Attore => ({ chi, x, y: Y, posa: posa as Attore["posa"] });
const va = (t: number, da: number, a: number) => liscio(clamp((t - da) / (a - da)));
export const prova: Prova = {
  durata: 9,
  regia: {
    luogo: "rive_basse",
    tagli: [3, 6, 9].map((fino) => ({ fino, fuoco: "figure" as const, primoPiano: false })),
    camera: (i) => (i.t < 3 ? { x: 1350, y: 760, z: 0.62 } : { x: 1350, y: 930, z: 0.85 }),
    luce: () => LUCI.giorno,
    attori: (i) => {
      const t = i.t % 3;
      if (i.t < 3) {
        // Rocco davanti a lei: la zampa sta sopra la proboscide
        const z = dove(POSE.porge, "zampa", 1, i.t);
        const [zolla, rocco] = [700, 1940];
        return [p("zolla", zolla, { yaw: 0.8, testaPitch: 0.12, proboscide: puntoA(rocco + z.x - zolla, z.y, 0.8), proboscideSu: va(t, 0.4, 1.6), riccio: 1 }), p("rocco", rocco, POSE.porge)];
      }
      if (i.t < 6) return [p("bufalo", 1000, { cucciolo: 1, yaw: 0.7 }), p("rocco", 1560, { ...fermo(i.t), ...DA_PICCOLO }), p("bufalo", 2050, { yaw: -0.6 })];
      const u = incassa(t, { da: 1, passo: true });
      const x = lerp(300, 860, clamp(t)) - 60 * va(t, 1.1, 1.8);
      return [p("rocco", 1800 + u.dx, { ...POSE.aspetta, ...u.posa, testaPitch: POSE.aspetta.testaPitch + (u.posa.testaPitch ?? 0) }), p("mastino", x, { yaw: 1.25, carica: 1 - va(t, 1.2, 2), passo: x / 100 })];
    },
  },
};
