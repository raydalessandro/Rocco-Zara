// Prova delle zampe sul terreno: Zara e una lince passano dalla passerella ai massi. Alla regia basta la strada.
// `--prova cartoni/cel/prove/terreno.ts`; per il «prima» si toglie `terreno`.
import { cammina, fermo } from "../cast/rocco/moto";
import { passoLince } from "../cast/lince/posa";
import { passoZara } from "../cast/zara/posa";
import { luogo } from "../luoghi/rivalba/index";
import type { Prova } from "../motore/contratti";
import { LUCI } from "../motore/luci";

const YAW = 1.2;
const DA = 760;
const V = 215;
export const prova: Prova = {
  durata: 16,
  regia: {
    luogo: "rivalba",
    mondoDa: 40,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => ({ x: DA + 60 + V * i.t, y: 960, z: 1 }),
    luce: () => LUCI.giorno,
    meteo: () => ({ piena: 0.5 }),
    attori: (i) => {
      const x = DA + V * i.t;
      const l = x + 420;
      const R = cammina(i.t, { da: -1, durata: 17, passi: 28, yaw: YAW });
      return [
        { chi: "rocco", x: 60 + R.dx, y: luogo.terra(100) - 14, posa: { ...fermo(i.mondo, YAW), ...R.posa } },
        { chi: "lince", x: l, y: luogo.terra(l), posa: { inPiedi: 1, seme: 4, yaw: YAW, testaYaw: 1.05, corsa: 0.25, passo: passoLince((V * i.t) / Math.sin(YAW), 0.25) + 1 } },
        { chi: "zara", x, y: luogo.terra(x), posa: { inPiedi: 1, yaw: YAW, testaYaw: 1.05, coda: 0.5, passo: passoZara((V * i.t) / Math.sin(YAW)) + 0.01 } },
      ];
    },
  },
};
