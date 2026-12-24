// s11 · Pelle nuova (p.8): la biscia tra le corna del bue, ferma al centro. Tutti i musi guardano altrove.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { FALCATA_BUE } from "../../../cel/cast/bue";
import { FALCATA_BUFALO } from "../../../cel/cast/bufalo";
import { popola } from "../../../cel/vita";
import { EP09 } from "../copione";
import { bestia, gira, sempre, tempi, zoccoli } from "./comune";

const T = tempi(EP09, "s11");
const V = 105;
const LUI = { x: 2300, y: 1400 };
function attori(i: Istante): Attore[] {
  const x = LUI.x + V * i.t;
  const va = (k: number) => sempre(i.t + k, V);
  const via = { collo: -0.55, testaPitch: 0.25, gy: 0.5, orecchie: [0.55, 0.55] as [number, number], pup: 0.42 };
  return [
    bestia(i, "bufalo", x - 640, 1270, { ...zoccoli(va(0.4), 1.25, FALCATA_BUFALO, 0.84), seme: 2, ...via, testaYaw: 0.1, gx: -0.6 }, { scala: 0.84 }),
    bestia(i, "bufalo", x + 760, 1275, { ...zoccoli(va(1.1), 1.25, FALCATA_BUFALO, 0.84), seme: 3, ...via, testaYaw: 1.75, gx: 0.6 }, { scala: 0.84 }),
    bestia(i, "bue", x, LUI.y, { ...zoccoli(va(0), 0.95, FALCATA_BUE), seme: 1, biscia: 1, collo: -0.2, testaYaw: 0.75, testaPitch: 0.16, gy: 0.8, gx: 0, sorriso: -0.2, orecchie: [0.5, 0.5] }),
    bestia(i, "bue", x - 1120, 1440, { ...zoccoli(va(0.8), 1.25, FALCATA_BUE), seme: 3, ...via, testaYaw: 0.35, gx: -0.7 }),
    bestia(i, "bufalo", x + 1250, 1440, { ...zoccoli(va(1.5), 1.25, FALCATA_BUFALO), seme: 5, ...via, testaYaw: 1.8, gx: 0.6 }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "aperto_via",
  mondoDa: 270,
  cielo: 5,
  tagli: [{ fino: T.a(0) + 0.15, primoPiano: false }, { fino: T.su(1, "Che è il") - 0.15, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) => {
    const x = LUI.x + V * i.t;
    const [a, b] = ([
      [[x + 120, 960, 0.66], [x + 120, 940, 0.76]],
      [[x + 260, 760, 1.5], [x + 270, 760, 1.66]],
      [[x + 120, 930, 0.72], [x + 120, 930, 0.72]],
    ] as const)[i.taglio.n];
    return respiro(camTra(a, b, i.taglio.u, true), i.mondo);
  },
  attori,
}, { vita: 0.3 }), { quanto: 0.2 });
