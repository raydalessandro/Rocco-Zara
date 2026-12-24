// s15a · Il canneto non ci fu più (p.11): tre passi di Rocco, e le canne sono tutte a terra. Chiede scusa a loro.
import { cammina, ombraSotto } from "../../../cel/cast/rocco/moto";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro, scossa } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { dopoAttesa } from "../attese";
import { FINE_PASSI, RIVA, canneAttorno, ombraZara, rocco, roccoSta, zara, zaraSta } from "./incontro";
import { luceDi, rigira } from "./rigiro";

const YAW = -1.1;
/** I tre passi cadono sui tre schianti del copione: a questi punti della prima voce. */
const SCHIANTI = [0.307, 0.594, 0.881] as const;
const schianto = (i: Istante, n: number) => lerp(i.battute[0].da, i.battute[0].a, SCHIANTI[n]);
const DURA = 1.15;
const PASSO = { da: 0, durata: DURA, passi: 4, yaw: YAW } as const;
/** Quanto avanza a ogni passo (verso sinistra: negativo). */
const AVANTI = cammina(DURA, PASSO).dx;
const PARTE = FINE_PASSI - 3 * AVANTI;
const Z = PARTE + 640;

/** Fin dove sono piegate le canne: chi cade spinge le altre, e alla fine non ne resta una. */
const petto = (i: Istante, t: number) => strada(i, t).x - 150 - 480 * rampa(t, schianto(i, 0) - 0.3, schianto(i, 2) + 0.2);

/** Dov'è Rocco e come tiene le zampe: tre passi, ognuno finisce un attimo dopo il suo schianto. */
function strada(i: Istante, t: number) {
  const n = [0, 1, 2].filter((k) => t >= schianto(i, k) - DURA * 0.6).length - 1;
  const T = cammina(n < 0 ? -1 : t, { ...PASSO, da: n < 0 ? 0 : schianto(i, n) - DURA * 0.6 });
  return { x: PARTE + Math.max(0, n) * AVANTI + T.dx, y: RIVA + T.dy, T, fatti: n + 1 };
}

function lui(i: Istante): Attore {
  const { t } = i;
  const [, scusa] = i.battute;
  const { x, y, T } = strada(i, t);
  const [os, od] = T.posa.orecchie ?? [0, 0];
  const E = roccoSta(i, [0.9, 7.35, 10.4]);
  // curioso e contento; poi si accorge
  const capisce = rampa(t, i.battute[0].a + 0.25, i.battute[0].a + 0.9);
  const chiede = rampa(t, scusa.da - 0.35, scusa.da) * (1 - rampa(t, scusa.a + 0.3, scusa.a + 0.9));
  return rocco(
    x,
    {
      ...E,
      ...T.posa,
      testaYaw: lerp(-0.95, -0.7, capisce),
      testaPitch: lerp(0.06, 0.24, capisce) + 0.08 * chiede + (T.posa.testaPitch ?? 0),
      gx: lerp(-0.4, i.t > i.battute[0].a + 1.3 ? -0.55 : 0.25, capisce),
      gy: lerp(0.1, 0.75, capisce),
      sorriso: lerp(0.6, -0.2, capisce),
      pena: 0.8 * capisce,
      pup: 0.54,
      orecchie: [os + 0.7 * capisce, od + 0.6 * capisce],
      },
    { y },
  );
}

function lei(i: Istante): Attore {
  const [voce] = i.battute;
  const E = zaraSta(i, [1.6, 5.9]);
  // a ogni schianto un sussulto, le orecchie giù
  const colpo = [0, 1, 2].reduce((s, n) => s + rampa(i.t, schianto(i, n), schianto(i, n) + 0.1) * (1 - rampa(i.t, schianto(i, n) + 0.15, schianto(i, n) + 0.75)), 0);
  const dopo = rampa(i.t, voce.a, voce.a + 0.5);
  return zara(
    Z,
    { ...E, yaw: -0.8, testaYaw: -0.8, testaPitch: -0.08, gx: -0.45, gy: -0.15, sorpresa: 0.8 * colpo + 0.35 * dopo, orecchie: [E.orecchie[0] + 0.7 * colpo, E.orecchie[1] + 0.7 * colpo], pup: lerp(0.5, 0.36, colpo), sorriso: 0.35 * (1 - rampa(i.t, schianto(i, 0), schianto(i, 0) + 0.3)) },
    { y: RIVA },
  );
}

export const regia: Regia = popola(rigira(dopoAttesa("s15a", {
  luogo: "soglia_riva",
  cielo: 1,
  mondoDa: 90,
  tagli: [{ fino: 6.75, primoPiano: false }, { fino: 9.25, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
  camera(i) {
    const c = respiro(
      perTaglio(i, [
        { da: [2360, 900, 0.7], a: [2330, 900, 0.7], morbida: true },
        { da: [1790, 760, 1.3], a: [1780, 775, 1.38], morbida: true },
        { da: [2300, 890, 0.71], a: [2300, 870, 0.66], morbida: true },
      ]),
      i.mondo,
    );
    return [0, 1, 2].reduce((k, n) => scossa(k, i.t, schianto(i, n), 7, 0.45), c);
  },
  luce: luceDi("s15a"),
  attori: (i) => (i.taglio.n === 1 ? [lui(i)] : [lei(i), lui(i)]),
  ombre: (i) => [...ombraSotto(strada(i, i.q).x, RIVA, YAW), ...(i.taglio.n === 1 ? [] : ombraZara(Z, RIVA))],
  cose: (i) => canneAttorno(petto(i, i.q)),
}), [
  { chi: "rocco", gesto: "capisce", su: "non ci fu più", dopo: 0.4, forza: 0.5 },
  { chi: "zara", gesto: "tenerezza", su: "Al canneto", dopo: 0.3 },
]));
