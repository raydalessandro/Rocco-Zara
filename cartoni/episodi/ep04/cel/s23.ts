// s23 · Freddo alle ginocchia (p.16): una sponda di fango nel varco. Apre gli occhi: è Rocco. Esce un fianco alla volta.
import { POSE, esce, nellAcqua } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import { VARCO } from "../../../cel/luoghi/rive_basse";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { type Attore, argine, ombra, pausa, pelo, quando, scena, zaraFerma } from "./comune";

const { b } = scena("s23");
const [ancora, freddo, prima] = b;
const VICINO = pausa(ancora, freddo) - 0.1;
const FUORI = pausa(freddo, prima);
const APRE = quando(ancora, "era diventato") + 0.2;
const PIENA = 0.34;
const XZ = 1120;

export const regia: Regia = {
  luogo: "rive_basse",
  fondale: "albaFredda",
  cielo: 9,
  tagli: [{ fino: VICINO, primoPiano: false }, { fino: FUORI, fuoco: "terra", primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [2050, 960, 0.7], a: [1880, 1010, 0.98], morbida: true },
        { da: [1750, 1020, 1.45], a: [1740, 1020, 1.58], morbida: true },
        { da: [1680, 980, 0.95], a: [1620, 960, 0.86], morbida: true },
      ]),
      i.mondo,
    ),
  luce: () => LUCI.albaFredda,
  meteo: () => ({ vento: 0.1, nebbia: 0.4, piena: PIENA }),
  attori(i): Attore[] {
    const { t } = i;
    const apre = rampa(t, APRE, APRE + 0.9);
    const E = esce(t, { da: FUORI + 0.5, durata: 5.2, affonda: 150, resta: 40 });
    const libero = rampa(t, FUORI + 5.2, FUORI + 6.4);
    const posa: PosaRocco = {
      ...POSE.infangato,
      ...E,
      yaw: -1.15,
      testaYaw: lerp(-1.05, -0.95, apre),
      testaPitch: (E.testaPitch ?? 0) + lerp(0.16, -0.02, apre) - 0.06 * libero,
      resp: Math.sin(i.mondo * 1.3),
      chiuso: Math.max(1 - apre * 0.86, batti(t, [freddo.a + 0.4, FUORI + 3])),
      orecchie: [lerp(0.8, 0.35, apre), lerp(0.8, 0.45, apre)],
      gx: -0.4,
      gy: 0.3,
      sorriso: 0.1 + 0.45 * Math.max(libero, rampa(t, freddo.a, freddo.a + 0.6) * 0.4),
      pena: 0.5 * (1 - libero),
      bocca: i.bocca("rocco"),
    };
    const rocco: Attore = { chi: "rocco", x: VARCO.x + 90, y: nellAcqua(pelo(PIENA), posa), posa };
    if (i.taglio.n === 1) return [rocco];
    const gioia = rampa(t, FUORI + 4.4, FUORI + 5.6);
    return [rocco, { chi: "zara", x: XZ, y: argine(XZ), posa: { ...zaraFerma(i, 1, [2.2, FUORI + 2.4]), testaPitch: -0.08, inPiedi: 1, coda: 0.3 + 0.3 * gioia, sorriso: 0.15 + 0.6 * gioia, orecchie: [-0.12, -0.12] } }];
  },
  ombre: (i) => (i.taglio.n === 1 ? [] : [ombra(XZ, argine(XZ), 200)]),
};
