// I gesti chiesti da chi gira: seduta male di spalle, il passo di lato, il salto col carico, la lontra che grida, la scheggia.
//   npm run cartone:cel -- --prova cartoni/cel/cast/cervara/prova_gesti.ts --foglio 12
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { rampa } from "../../motore/numeri";
import { type PosaLince, passoLince } from "../lince/posa";
import type { PosaLontra } from "../lontra/posa";

const Y = 1190;
export const prova: Prova = {
  durata: 14,
  regia: {
    luogo: "soglia",
    tagli: [2, 4, 7, 10, 12, 99].map((fino) => ({ fino, primoPiano: false })),
    camera: (i) => [{ x: 1200, y: 920, z: 1.35 }, { x: 1200, y: 920, z: 1.35 }, { x: 1200, y: 920, z: 1.1 }, { x: 500, y: 980, z: 1.8 }, { x: 1200, y: 960, z: 1.8 }, { x: 1210, y: 860, z: 2.6 }][i.taglio.n],
    luce: () => LUCI.giorno,
    attori(i): Attore[] {
      const { t } = i;
      const n = i.taglio.n;
      if (n === 0) {
        const posa = (p: PosaLince) => p;
        return [{ chi: "cervara", x: 1000, y: Y, posa: posa({ yaw: 2.9, testaYaw: 2.6, male: 1, orecchie: [0.4, 0.2] }) }, { chi: "cervara", x: 1420, y: Y, posa: posa({ yaw: 2.9, testaYaw: 2.9 }) }];
      }
      if (n === 1) {
        const u = rampa(t, 2.4, 3.4);
        const posa: PosaLince = { inPiedi: 1, yaw: 0.2, testaYaw: 0.3, passo: u * Math.PI * 2 + 0.001, ampiezza: 0.4 * Math.sin(Math.PI * u) };
        return [{ chi: "cervara", x: 1140 + 120 * u, y: Y, posa }];
      }
      if (n === 2) {
        const d = 420 * (t - 4);
        const f = ((t - 4) / 1.1) % 1;
        const posa: PosaLince = { seme: 4, inPiedi: 1, corsa: 0.7, passo: passoLince(d, 0.7), yaw: 1.3, testaYaw: 1.1, porta: t < 5.5 ? "cucciolo" : "cesta" };
        return [{ chi: "lince", x: 560 + d, y: Y - 90 * 4 * f * (1 - f), posa }];
      }
      if (n === 3) {
        const posa: PosaLontra = { seme: 2, nuota: 1, yaw: 0.4, testaYaw: 0.3, testaPitch: -0.25, sorpresa: 1, bocca: 0.7 * Math.abs(Math.sin(t * 5)), testaRoll: 0.1 * Math.sin(t * 3) };
        const via: PosaLontra = { seme: 1, nuota: 1, yaw: -1 + 1.2 * (t - 7), testaYaw: -0.6 + (t - 7), testaRoll: 0.4 * Math.sin(t * 2), sorpresa: 1 };
        return [{ chi: "lontra", x: 300, y: 1050, posa: via }, { chi: "lontra", x: 640, y: 1130, finoA: 1080, posa }];
      }
      if (n === 5) {
        // la notte alle Coppelle: seduta male, e malinconica
        const posa = (triste: number): PosaLince => ({ yaw: 0.5, testaYaw: 0.35, male: 1, triste });
        return [{ chi: "cervara", x: 1010, y: Y, posa: posa(0) }, { chi: "cervara", x: 1390, y: Y, posa: posa(rampa(t, 12.2, 13)) }];
      }
      const posa: PosaLontra = { yaw: 0.6, testaYaw: 0.4, scheggia: 1, china: 0.15 };
      return [{ chi: "brenta", x: 1200, y: Y, posa }];
    },
  },
};
