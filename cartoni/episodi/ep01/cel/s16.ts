// s16 · Il fischio lungo (p.13): la marmotta fischia due volte; a sud il cielo mette su un colore nuovo; il vento gira.
import { aScatti } from "../../../cel/cast/cecca/gesti";
import type { PosaMarmotta } from "../../../cel/cast/marmotta/posa";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { mescolaLuce } from "../../../cel/motore/luci";
import { batti, clamp, lerp, rampa, scatto } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { dopoAttesa } from "../attese";
import { TERRA, quando } from "./incontro";
import { NOTTE, att, ombre, roccoSta, zaraSta } from "./tempesta";
import { luceDi, rigira } from "./rigiro";

const MARMOTTA = { x: 1500, y: 1200 } as const;
const XZ = 1200;
const XR = 1890;

/** I due fischi del copione: corto, e poi quello lungo. Cadono dentro la prima frase. */
const fischi = (i: Istante, t: number) => {
  const a = i.battute[0].da + 0.82;
  const b = a + 1.02;
  return rampa(t, a - 0.02, a + 0.08) * (1 - rampa(t, a + 0.38, a + 0.5)) + rampa(t, b - 0.02, b + 0.1) * (1 - rampa(t, b + 1, b + 1.2));
};

function marmotta(i: Istante): Attore {
  const { t } = i;
  const f = fischi(i, t);
  const testa = aScatti(t, [
    [0, { testaYaw: 1.0, testaPitch: 0.35 }],
    [0.55, { testaYaw: 1.0, testaPitch: -0.05, sorpresa: 1 }],
    [1.35, { testaYaw: 0.75, testaPitch: 0 }],
    [4.2, { testaYaw: 1.2, testaPitch: -0.08, sorpresa: 0.7, gx: 0.3 }],
  ]);
  const posa: PosaMarmotta = { yaw: 0.95, ritta: clamp(scatto(t, 0.6, 0.45), 0, 1.04), ...testa, fischio: f, chiuso: batti(t, [4.6]), orecchie: [f * 0.6, f * 0.6], resp: Math.sin(t * 4), sorriso: -0.1 };
  return { chi: "marmotta", ...MARMOTTA, posa };
}

function iDue(i: Istante): Attore[] {
  const { t } = i;
  const [, , vento] = i.battute;
  const R = roccoSta(i, [8.2, 15.1]);
  const Z = zaraSta(i, [7.1, 16.4]);
  if (i.taglio.n === 1) {
    // di spalle, a guardare la riva di nuvole che avanza
    const g = rampa(i.taglio.u, 0.15, 0.4);
    return [
      att("rocco", XR, TERRA, { ...R, yaw: 2.35, testaYaw: lerp(1.9, 1.62, g), testaPitch: -0.02, gx: 0.5, gy: 0, pena: 0.4, orecchie: [R.orecchie[0], R.orecchie[1]] }),
      att("zara", XZ, TERRA + 20, { ...Z, yaw: 2.4, testaYaw: lerp(1.7, 1.5, g), testaPitch: -0.12, gx: 0.5, gy: -0.1 }),
    ];
  }
  // annusa: il muso si alza, gli occhi si chiudono un momento; «Non di lago»: li riapre
  const annusa = rampa(t, quando(vento, "portò") - 0.2, quando(vento, "portò") + 0.5);
  const capisce = rampa(t, quando(vento, "Non di"), quando(vento, "Non di") + 0.3);
  const guarda = rampa(t, vento.a - 0.6, vento.a + 0.1);
  const soffia = rampa(t, vento.da - 0.2, vento.da + 0.9);
  return [
    att("rocco", XR - 30, TERRA, {
      ...R,
      yaw: 0.8,
      testaYaw: lerp(0.95, 0.3, guarda),
      testaPitch: 0.04 - 0.1 * annusa * (1 - guarda) + 0.12 * guarda,
      gx: lerp(0.4, -0.6, guarda),
      gy: lerp(0, 0.5, guarda),
      vento: -0.8 * soffia,
      pena: 0.35 + 0.3 * capisce,
      orecchie: [R.orecchie[0] + 0.3 * soffia, R.orecchie[1] + 0.3 * soffia],
    }),
    att("zara", XZ, TERRA + 20, {
      ...Z,
      yaw: 0.7,
      testaYaw: 0.8,
      testaPitch: -0.05 - 0.16 * annusa,
      collo: 0.5 * annusa,
      gx: 0.45,
      gy: -0.2,
      chiuso: Math.max(Z.chiuso, 0.95 * annusa * (1 - capisce)),
      sorpresa: 0.4 * capisce,
      pup: lerp(0.5, 0.38, capisce),
      gonfia: 0.25 * capisce,
      orecchie: [Z.orecchie[0] + 0.35 * soffia * (1 - capisce), Z.orecchie[1] + 0.35 * soffia * (1 - capisce)],
    }),
  ];
}

export const regia: Regia = popola(rigira(dopoAttesa("s16", {
  luogo: "soglia",
  cielo: 5,
  mondoDa: 210,
  tagli: [{ fino: 5.45, primoPiano: false }, { fino: 12.3 }, { fino: 99, fuoco: "figure" }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1530, 1055, 1.75], a: [1530, 1085, 2.1], morbida: true },
        { da: [1590, 850, 0.8], a: [1660, 830, 0.68], morbida: true },
        { da: [1660, 760, 0.94], a: [1640, 760, 1.02], morbida: true },
      ]),
      i.mondo,
    ),
  luce: (i) => mescolaLuce(luceDi("s16")({ t: 0, durata: 1 }), NOTTE, i.taglio.n === 0 ? 0 : 0.1 + 0.4 * rampa(i.t, 5.4, 16)),
  meteo(i) {
    if (i.taglio.n === 0) return { vento: 0.35 };
    // prima di girare il vento cade: poi torna dall'altra parte, dalla tempesta
    if (i.taglio.n === 1) return { fronte: lerp(0.12, 0.6, rampa(i.t, 5.4, 12.3)), vento: 0.12 };
    return { fronte: lerp(0.6, 0.72, i.taglio.u), verso: -1, vento: 0.75 };
  },
  attori: (i) => (i.taglio.n ? iDue(i) : [marmotta(i)]),
  ombre: (i) => (i.taglio.n ? ombre(XR, TERRA, XZ, TERRA + 20, i.taglio.n === 1 ? 2.35 : 0.8) : [{ x: 1492, y: 1204, a: 92, b: 15, forza: 0.6 }]),
}), [
  { chi: "rocco", gesto: "annusa", su: "portò odore" },
  { chi: "zara", gesto: "annusa", su: "portò odore", dopo: 0.3 },
  { chi: "zara", gesto: "allerta", su: "di acqua", dopo: 0.2 },
]), { quanto: 0.4 });
