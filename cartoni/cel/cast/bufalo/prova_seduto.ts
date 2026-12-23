// Chi ha la coda lunga e si siede: Sodo davanti al fuoco (ep09), il mulo, il bue. Si accucciano, da più lati.
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { clamp, liscio } from "../../motore/numeri";

export const prova: Prova = {
  durata: 4,
  regia: {
    luogo: "rive_basse",
    tagli: [{ fino: 4, fuoco: "figure", primoPiano: false }],
    camera: () => ({ x: 1750, y: 860, z: 0.5 }),
    luce: () => LUCI.giorno,
    attori: ({ t }) =>
      ([["bufalo", 0.7], ["bufalo", -1.3], ["bufalo", 2.5], ["mulo", 0.9], ["bue", -0.6]] as const).map(([chi, yaw], n): Attore => ({
        chi, x: 150 + n * 820, y: n % 2 ? 1080 : 1180, posa: { yaw, accucciato: liscio(clamp((t - 0.6) / 2)) } as Attore["posa"],
      })),
  },
};
