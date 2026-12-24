// s04 · Il martin pescatore (p.1): guarda giù, si butta, e il lago resta a disegnare cerchi.
import { battito } from "../../../cel/cast/cecca/ali";
import { aScatti } from "../../../cel/cast/cecca/gesti";
import type { PosaMartin } from "../../../cel/cast/martin/posa";
import { POSATOIO } from "../../../cel/luoghi/soglia_riva";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { clamp, lerp, rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { dopoAttesa } from "../attese";
import { rumore } from "./zara_sola";
import { luceDi, rigira } from "./rigiro";

const BUCO = { x: 960, y: 1150 } as const;
/** Lo schiocco: 2,35 s nel copione, dentro una didascalia che va da 0,5 a 5,8. */
const schiocco = (i: Istante) => rumore(i.battute[0], (2.35 - 0.5) / 5.3);

function lui(i: Istante): { x: number; y: number; posa: PosaMartin } | null {
  const { t } = i;
  const K = schiocco(i);
  if (i.taglio.n === 0) {
    const testa = aScatti(t, [
      [0, { testaYaw: -0.3, testaRoll: 0.05 }],
      [0.45, { testaYaw: -0.75, testaRoll: 0.28, testaPitch: 0.15, gy: 0.5 }],
      [0.95, { testaYaw: -1.1, testaPitch: 0.42, gy: 0.7, gx: -0.3 }],
    ]);
    return { ...POSATOIO, posa: { yaw: -0.8, ...testa, resp: Math.sin(t * 5), busto: 0.45 * rampa(t, 1.05, 1.3) } };
  }
  if (t < K) {
    const u = clamp((t - i.taglio.da) / (K - i.taglio.da));
    const giu = rampa(u, 0.3, 0.55);
    const s = clamp((u - 0.35) / 0.65);
    const f = t * 5;
    return { x: lerp(1530, BUCO.x, u), y: lerp(690, BUCO.y + 40, s * s) - battito(f) * 5 * (1 - giu), posa: { yaw: -1.35, busto: 1, tuffo: giu, ali: 1, colpo: lerp(battito(f), 0.35, giu), raccolte: 1 } };
  }
  // riemerge e se ne va basso sul lago, senza fretta
  const u = t - K - 1.05;
  if (u < 0) return null;
  const su = rampa(u, 0, 0.7);
  return { x: BUCO.x - 40 - 330 * u - 40 * u * u, y: BUCO.y + 20 - 210 * su - battito(u * 4.2) * 6, posa: { yaw: -1.35, busto: 1, ali: 1, colpo: battito(u * 4.2), raccolte: su, tuffo: 0 } };
}

export const regia: Regia = popola(rigira(dopoAttesa("s04", {
  luogo: "soglia_riva",
  cielo: 2,
  tagli: [{ fino: 1.35, fuoco: "terra", primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [2190, 700, 3.4], a: [2180, 702, 3.6] },
        { da: [1120, 985, 1.05], a: [1010, 1030, 1.3], morbida: true },
      ]),
      i.mondo,
    ),
  luce: luceDi("s04"),
  meteo: () => ({ vento: 0.25, luccichii: 0.8 }),
  attori(i) {
    const l = lui(i);
    return l ? [{ chi: "martin", ...l }] : [];
  },
  cose(i) {
    if (!i.taglio.n) return [];
    const u = i.q - schiocco(i);
    return [{ tipo: "tuffo", dati: { ...BUCO, u, scala: 1.15 } }, { tipo: "tuffo", dati: { x: BUCO.x - 40, y: BUCO.y - 4, u: u - 1.05, scala: 0.5 } }];
  },
})));
