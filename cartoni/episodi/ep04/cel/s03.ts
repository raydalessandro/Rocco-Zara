// s03 · L'acqua alle tane (p.1): il grido dal basso, la marmotta dritta che fischia, i due che si voltano.
import { cammina, ombraSotto } from "../../../cel/cast/rocco/moto";
import { VEDETTA } from "../../../cel/luoghi/altura";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { passoZara } from "../../../cel/cast/zara/posa";
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { type Attore, IMBRUNIRE, ombra, pelo, roccoFermo, scena, zaraFerma } from "./comune";

const { b } = scena("s03");
const [grido, arriva] = b;
/** I due fischi lunghi: gli stessi secondi stanno nei suoni del copione. */
export const FISCHI = [grido.a + 1.0, grido.a + 2.75] as const;
const ALTURA = grido.a + 0.5;
const RITO = FISCHI[1] + 1.35;
const LUNGO = 1.15;
const Y = 1236;
const parte = arriva.da + 0.5;
const piena = (t: number) => 0.18 + 0.16 * rampa(t, 0, ALTURA);
const R = (t: number) => cammina(t, { da: parte, durata: 4, passi: 9, yaw: -1.1 });

export const regia: Regia = {
  luogo: "coppelle",
  fondale: "tramonto",
  cielo: 2,
  tagli: [
    { fino: ALTURA, luogo: "rive_basse", primoPiano: false },
    { fino: RITO, luogo: "altura", primoPiano: false },
    { fino: 99, primoPiano: false },
  ],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [3190, 1220, 1.15], a: [3170, 1235, 1.3] },
        { da: [VEDETTA.x + 20, 830, 1.5], a: [VEDETTA.x + 20, 835, 1.72], morbida: true },
        { da: [2200, 930, 0.8], a: [2120, 930, 0.78], morbida: true },
      ]),
      i.mondo,
    ),
  luce: (i) => (i.taglio.n ? mescolaLuce(LUCI.tramonto, IMBRUNIRE, 0.7) : IMBRUNIRE),
  meteo: (i) => ({ vento: 0.3, piena: i.taglio.n ? 0 : piena(i.t) }),
  attori(i): Attore[] {
    const { t } = i;
    if (i.taglio.n === 0) {
      const su = rampa(t, 0.1, 0.5);
      return [
        { chi: "lontra", x: 3370, y: 1428, posa: { seme: 3, yaw: -0.35, testaYaw: lerp(0.5, -0.5, rampa(t, 1.1, 1.6)), testaPitch: -0.28 * su, sorpresa: 0.8, bocca: i.bocca("gente"), mani: [[-34, -128 - 20 * su, 40], [34, -128 - 20 * su, 40]], chiuso: 0 } },
        { chi: "lontra", x: 2960, y: pelo(piena(t)) + 4, posa: { seme: 2, nuota: 1, yaw: 0.9, testaYaw: 0.7, sorpresa: 0.4 } },
      ];
    }
    if (i.taglio.n === 1) {
      const f = Math.max(...FISCHI.map((a) => rampa(t, a - 0.12, a + 0.05) * (1 - rampa(t, a + LUNGO - 0.15, a + LUNGO + 0.1))));
      return [{ chi: "marmotta", ...VEDETTA, posa: { ritta: rampa(t, ALTURA - 0.4, ALTURA + 0.25), fischio: f, yaw: 0.55, testaYaw: 0.5, testaPitch: -0.1 * f, chiuso: batti(t, [FISCHI[1] - 0.35]) } }];
    }
    // si voltano: prima lei, poi lui; e vanno giù, verso il lago
    const lei = rampa(t, RITO + 0.35, RITO + 0.75);
    const lui = rampa(t, RITO + 0.75, RITO + 1.5);
    const T = R(t);
    const d = Math.max(0, t - parte + 0.4);
    const corre = 520 * Math.max(0, d - 0.25);
    const xz = 1880 - corre;
    return [
      { chi: "rocco", x: 2560 + T.dx, y: Y, posa: { ...roccoFermo(i, -1), passo: T.posa.passo, yaw: lerp(-0.85, -1.1, lui), testaYaw: lerp(-0.6, -1.15, lui), testaPitch: 0.1 + (T.posa.testaPitch ?? 0), orecchie: [0.1 - 0.3 * lui, 0.1 - 0.3 * lui], pena: 0.5 * lui, pup: 0.46 } },
      { chi: "zara", x: xz, y: Y, posa: { ...zaraFerma(i, 1), inPiedi: rampa(t, RITO + 0.6, RITO + 1.1), yaw: lerp(0.6, -1.2, rampa(t, RITO + 0.6, RITO + 1.3)), testaYaw: lerp(0.45, -1.2, lei), orecchie: [-0.25 * lei, -0.25 * lei], sorpresa: 0.5 * lei, corsa: 0.9, passo: passoZara(corre / Math.sin(1.2), 0.9) + 0.01, ampiezza: rampa(d, 0.1, 0.5), coda: 0.2 + 0.7 * lei } },
    ];
  },
  ombre(i) {
    if (i.taglio.n < 2) return [];
    const corre = 520 * Math.max(0, i.q - parte + 0.15);
    return [...ombraSotto(2560 + R(i.q).dx, Y, -0.9), ombra(1880 - corre, Y, 220, 0.5)];
  },
};
