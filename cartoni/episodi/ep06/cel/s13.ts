// s13 · Nessuno la vide andare (p.8): un'inquadratura sola, larga. La sacca esce da sotto il banco, passa dietro Rocco, dalla sua
// ombra alla slitta; e la slitta va.
import { FALCATA_FAGOTTO } from "../../../cel/cast/fagotto";
import { GRANDE } from "../../../cel/luoghi/orlo_mercato";
import { clamp, lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alPasso, fagotto, gente, luceDi, rocco, sacco, va, zara } from "./comune";

const DA = GRANDE.x - 880;
const SLITTA = 3720;
const R = { x: 3160, y: 1440 };
const SALTA = 3.5;
const PARTE = 4.5;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const m = va(t, 0.5, 2.9, SLITTA - 330 - DA);
  const torna = rampa(t, SALTA + 0.4, SALTA + 1);
  const f = va(t, PARTE, 3, 640);
  return [
    ...gente(i, [[1980, -1, 3], [4900, 1, 5]]),
    zara(i, DA + m.d, 1336, { ...alPasso(m, 1.25, 1), acquattata: 0.5 * (1 - torna), testaYaw: lerp(1.1, 0.35, torna) }),
    rocco(i, R.x, R.y, { testaYaw: -0.95, testaPitch: 0.02, gx: 0.6 * rampa(t, 1.4, 2) * (1 - rampa(t, 5, 6)), gy: -0.3, sorriso: 0.2, orecchie: [0, 0] }),
    // lui conta, e intanto non si accorge di niente
    fagotto(i, SLITTA + 430 + f.d, 1370, t < PARTE ? { ritta: 1, yaw: 0.6, testaYaw: 0.8 + 0.4 * Math.sin(t * 2), ciuffo: 0.4, coda: 0.4 } : { ritta: 0.15, yaw: 1.2, testaYaw: 1.1, passo: (f.d / FALCATA_FAGOTTO) * Math.PI * 2 + 0.001, ampiezza: f.vivo, ciuffo: 0.6, coda: 0.8 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s13"),
    cielo: 2,
    mondoDa: 260,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: () => ({ x: 3500, y: 930, z: 0.7 }),
    meteo: () => ({ vento: 0.2 }),
    attori,
    cose: (i): Cosa[] => {
      const { t } = i;
      const m = va(t, 0.5, 2.9, SLITTA - 330 - DA);
      const f = va(t, PARTE, 3, 640);
      const u = clamp((t - SALTA) / 0.45);
      const x = DA + 200 + m.d;
      return [
        { tipo: "slitta", piano: "dietro", dati: { x: SLITTA + f.d, y: 1356, scala: 0.8, carico: 0.72 + 0.28 * clamp(u * 4 - 3), gira: 0.008 * Math.sin(t * 19) * f.vivo } },
        ...(u < 1 ? [sacco(lerp(x, SLITTA - 20, u), lerp(1344, 1060, u) - 190 * 4 * u * (1 - u) * 0.6, { gira: 0.1 * Math.sin(t * 9) * m.vivo + 0.5 * u, ombra: u === 0 }, "dietro")] : []),
      ];
    },
  },
  {},
));
