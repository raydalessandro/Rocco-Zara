// s19 · La voce pulita (p.12): il tasso parla ai giurati della porta, e intanto gli occhi vanno alle uscite. Giù al molo, lontano,
// Rocco alza un orecchio.
import { GIUNTE, occhiAlleUscite } from "../../../cel/cast/tasso/gesti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { LUCE_ALBA_ROSA } from "../../../cel/luoghi/forterocca/comune/fuochi";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { alla, muto, quadro, rocco, tasso, testa } from "./comune";

const T = { x: 2660, y: 1370 };
const MOLO = 11.35;
const R = { x: 700, y: 1262 };
function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 3) {
    const sente = rampa(t, alla(i, "la sentì") - 0.1, alla(i, "la sentì") + 0.25);
    const freddo = rampa(t, alla(i, "gli mise freddo") - 0.2, alla(i, "gli mise freddo") + 0.5);
    return [rocco(i, R.x, R.y, { yaw: -0.85, testaYaw: -0.9 + 0.15 * sente, testaPitch: 0.3 - 0.2 * sente, orecchie: [0.4 - 0.5 * sente, 0.4], gx: 0.6 * sente, pena: 0.4 * freddo, trema: 0.7 * freddo * (1 - rampa(t, i.durata - 1.6, i.durata - 0.8)), sorriso: -0.1 * freddo, collo: 14 * freddo })];
  }
  const occhi = [3, alla(i, "Mi offro") - 1.4, alla(i, "Volontario") + 0.2].map((q) => occhiAlleUscite(t, q));
  const o = { gx: occhi.reduce((s, q) => s + q.gx!, 0), gy: occhi.reduce((s, q) => s + q.gy!, 0) };
  const mano = rampa(t, alla(i, "Mi offro") - 0.3, alla(i, "Mi offro") + 0.3) - rampa(t, alla(i, "Volontario") + 0.6, alla(i, "Volontario") + 1.3);
  return [
    muto(i, 1880, 1320, { seme: 2, polsi: 4, yaw: 0.9, testaYaw: 0.95 }),
    muto(i, 2060, 1350, { seme: 4, polsi: 5, yaw: 0.85, testaYaw: 0.95, testaPitch: 0.04 * Math.sin(t * 1.7) }),
    tasso(i, T.x, T.y, { yaw: -0.45, testaYaw: -0.4, testaPitch: 0.05 * mano, mani: [GIUNTE[0], [9 - 6 * mano, -100 - 12 * mano, 58 - 8 * mano]], sorriso: 0.6, ...(Math.abs(o.gx) > 0.02 ? o : { gx: -0.35, gy: 0 }) }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "forterocca_porta",
    fondale: "tramonto",
    cielo: 3,
    mondoDa: 560,
    peso: true,
    terreno: true,
    tagli: [{ fino: 4.25, primoPiano: false }, { fino: 8.0, fuoco: "figure", primoPiano: false }, { fino: MOLO, primoPiano: false }, { fino: 99, luogo: "conca_molo_rotto", primoPiano: false, sfuma: 1.2 }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [2330, 930, 0.8], a: [2350, 950, 0.84], morbida: true },
          quadro("minaccia", [testa("tasso", T.x, T.y)], { verso: -1, testa: 0.3, su: 0.42 }),
          { da: [2360, 1040, 1.1], a: [2370, 1045, 1.14], morbida: true },
          { da: [1580, 900, 0.64], a: [1520, 900, 0.66], morbida: true },
        ]),
        i.mondo,
      ),
    luce: () => LUCE_ALBA_ROSA,
    meteo: () => ({ vento: 0.2 }),
    attori,
  },
  {},
), { quanto: 0.2 });
