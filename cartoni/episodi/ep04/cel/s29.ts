// s29 · Il sì del lago (p.18): dal nodo al lago intero, di colpo. Le orecchie di Zara. Le rane. E poi solo ascoltare.
import { type PosaRana, coro } from "../../../cel/cast/rana";
import { ombraSotto } from "../../../cel/cast/rocco/moto";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { Y } from "./corte";
import { type Attore, ombra, quando, roccoFermo, scena, zaraFerma } from "./comune";

const { b } = scena("s29");
const [riprese] = b;
const ORECCHIE = quando(riprese, "in cui il nodo");
const RANE_ = quando(riprese, "Tutto insieme") - 0.2;
const ASCOLTO = riprese.a + 0.3;
const RANE = [[1735, 1262, 1, 0.55], [1880, 1300, 2, 0.1], [2035, 1268, 3, -0.6], [1600, 1322, 4, 0.8], [2140, 1330, 5, -0.9], [1980, 1352, 6, 0.3]] as const;
const [XZ, XR] = [1880, 2560];

export const regia: Regia = {
  luogo: "rivalba_alto",
  fondale: "albaLavata",
  cielo: 6,
  tagli: [
    { fino: ORECCHIE, primoPiano: false },
    { fino: RANE_, luogo: "coppelle", fuoco: "terra", primoPiano: false },
    { fino: ASCOLTO, luogo: "rive_basse", fuoco: "terra", primoPiano: false },
    { fino: 99, luogo: "coppelle", sfuma: 1.2, primoPiano: false },
  ],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [2300, 960, 0.9], a: [2300, 900, 0.64], morbida: true },
        { da: [XZ + 40, 960, 1.55], a: [XZ + 40, 955, 1.68], morbida: true },
        { da: [1870, 1215, 2.0], a: [1880, 1215, 1.8], morbida: true },
        { da: [2230, 980, 0.84], a: [2200, 930, 0.7], morbida: true },
      ]),
      i.mondo,
    ),
  // il primo sole
  luce: (i) => mescolaLuce(LUCI.albaLavata, LUCI.giorno, 0.35 + 0.35 * rampa(i.t, 0, ASCOLTO)),
  meteo: (i) => ({ vento: 0.12, luccichii: 0.8, piena: i.taglio.n === 2 ? 0 : 0.25 }),
  attori(i): Attore[] {
    const { t } = i;
    if (i.taglio.n === 0) return [];
    if (i.taglio.n === 2)
      return RANE.map(([x, y, seme, yaw]) => {
        const posa: PosaRana = { seme, yaw, testaYaw: yaw, acqua: 1, chiuso: batti(t, [RANE_ + 0.8 + seme * 0.4]), ...coro(i.mondo, seme, 1.15) };
        return { chi: "rana", x, y, posa };
      });
    // le orecchie, tutte e due: di colpo su, poi vanno a cercare da dove viene
    const su = rampa(t, ORECCHIE + 0.5, ORECCHIE + 0.75);
    const alza = rampa(t, ORECCHIE + 0.6, ORECCHIE + 1.5);
    const ride = rampa(t, ORECCHIE + 1.2, ORECCHIE + 2.4);
    const zara: Attore = { chi: "zara", x: XZ, y: Y, posa: { ...zaraFerma(i, 1, [ORECCHIE + 2.6, ASCOLTO + 2.8]), inPiedi: 0, coda: 0, yaw: 0.6, testaYaw: 0.5, testaPitch: lerp(0.3, -0.12, alza), gy: lerp(0.6, -0.2, alza), orecchie: [lerp(0.3, -0.45, su), lerp(0.35, -0.45, su)], sorpresa: 0.4 * su * (1 - ride), sorriso: 0.75 * ride } };
    if (i.taglio.n === 1) return [zara];
    const giu = rampa(t, ASCOLTO + 1.2, ASCOLTO + 2.4);
    return [
      { chi: "rocco", x: XR, y: Y, posa: { ...roccoFermo(i, -1, []), fango: 0.45, testaPitch: 0.1, sorriso: 0.5, pena: 0, chiuso: 0.9 * giu, orecchie: [-0.1, -0.1] } },
      zara,
    ];
  },
  ombre: (i) => (i.taglio.n === 1 ? [ombra(XZ, Y, 210, 0.45)] : i.taglio.n === 3 ? [...ombraSotto(XR, Y, -0.85, 1, 0.5), ombra(XZ, Y, 210, 0.45)] : []),
  cose: (i) => (i.taglio.n === 2 ? [{ tipo: "canne", piano: "dietro", dati: { da: 1440, a: 2320, y: 1232, quante: 40, seme: 41, alte: 520 } }] : []),
};
