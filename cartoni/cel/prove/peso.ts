// Prova del peso: chi cammina nella neve lascia le impronte, affonda appena, e porta con sé la sua ombra.
// Si gira com'è (`--prova cartoni/cel/prove/peso.ts --foglio 6`); per il «prima» si toglie `peso`.
import { cammina, fermo } from "../cast/rocco/moto";
import { FALCATA, passoZara } from "../cast/zara/posa";
import { luogo } from "../luoghi/neve_antica/index";
import { camTra } from "../motore/camera";
import type { Prova } from "../motore/contratti";
import { LUCI } from "../motore/luci";

const YAW = 1.45;
const DA = 700;
const DURA = 9;
const Y = luogo.terra(DA) + 40;

export const prova: Prova = {
  durata: DURA,
  regia: {
    luogo: "neve_antica",
    fondale: "albaLavata",
    peso: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => camTra([1290, 930, 0.72], [1860, 960, 0.86], i.t / DURA, true),
    luce: () => LUCI.albaLavata,
    attori: (i) => {
      const R = cammina(i.t, { da: -0.5, durata: DURA - 1, passi: 14, yaw: YAW });
      const strada = 60 + Math.min(1, i.t / DURA) * FALCATA.cammino * 5.2;
      return [
        { chi: "rocco", x: DA + 600 + R.dx, y: Y, posa: { ...fermo(i.mondo, YAW), ...R.posa, testaYaw: 1.2, testaPitch: 0.1 + (R.posa.testaPitch ?? 0), sorriso: 0.3 } },
        { chi: "zara", x: DA + strada, y: Y + 60, posa: { inPiedi: 1, yaw: YAW, testaYaw: 1.1, passo: passoZara(strada / Math.sin(YAW)) + 0.001, ampiezza: 1, coda: 0.7, sorriso: 0.4, gx: 0.3 } },
      ];
    },
  },
};
