// s21 · Mille luccichii (p.17): di nuovo la gazza. Li guarda, guarda l'involto; e quando il lago si accende, per una volta resiste.
import { aScatti, stacco, volo } from "../../../cel/cast/cecca/gesti";
import type { PosaCecca } from "../../../cel/cast/cecca/posa";
import { POSATOIO } from "../../../cel/luoghi/soglia_riva/index";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { respiro } from "../../../cel/motore/camera";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { batti, clamp, lerp, rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { dopoAttesa } from "../attese";
import { quando } from "./incontro";
import { RIVA_Y, R_RIVA, TRA_LE_CANNE, Z_RIVA, att, ombre, roccoSta, zaraSta } from "./tempesta";
import { GIORNO, rigira } from "./rigiro";

const INVOLTO = 2;
const LAGO = 3;
const VIA = 4;
/** Il primo colpo d'ali del copione, dentro l'ultima frase. */
const parte = (i: Istante) => i.battute[2].da + 4.3;

function gazza(i: Istante): Attore {
  const { t } = i;
  const [, guardo, sole] = i.battute;
  const p = parte(i);
  if (t < p) {
    const loro = quando(guardo, "tutti");
    const ancora = quando(guardo, "poi ancora");
    const luce = quando(sole, "mille");
    const testa = aScatti(t, [
      [0, { testaYaw: -0.5, testaRoll: 0.12, testaPitch: 0.12, gx: -0.2, gy: 0.3 }],
      [1.1, { testaYaw: 0.5, testaRoll: -0.2, testaPitch: 0.2, gx: 0.2, gy: 0.5 }],
      [2.5, { testaYaw: 0.8, testaRoll: 0.3, testaPitch: 0.25, gx: 0.3, gy: 0.6, furba: 0.5 }],
      [loro, { testaYaw: 1.0, testaRoll: 0.05, testaPitch: 0.3, gx: 0.4, gy: 0.6 }],
      [loro + 1, { testaYaw: 0.85, testaRoll: -0.15, testaPitch: 0.38, gx: 0.3, gy: 0.7 }],
      [ancora, { testaYaw: 1.0, testaRoll: 0.15, testaPitch: 0.25, gx: 0.4, gy: 0.5 }],
      // il lago si accende: la testa va da sola, e lei la riporta indietro
      [luce, { testaYaw: -0.9, testaRoll: 0, testaPitch: 0.15, sorpresa: 1, pup: 0.85, cresta: 1, gx: -0.4, gy: 0.4 }],
      [p - 0.75, { testaYaw: 0.75, testaRoll: 0, testaPitch: 0.05, cresta: 0.3, furba: 0.9, gx: 0.3, gy: 0.1 }],
    ]);
    const posa: PosaCecca = { yaw: 0.6, ...testa, resp: Math.sin(i.mondo * 3.1), chiuso: batti(t, [0.8, 3.2, p - 0.7]), busto: 0.06, coda: 0.12, bocca: 0.25 * (rampa(t, luce, luce + 0.1) - rampa(t, p - 1, p - 0.75)) };
    return { chi: "cecca", ...POSATOIO, posa };
  }
  // via verso sud, alta: passa sopra le loro teste, mai dietro
  const u = t - p;
  const a = clamp(u / 0.6);
  const v = volo(u);
  const s = Math.max(0, u - 0.25);
  const posa: PosaCecca = { yaw: 1.3, testaYaw: 1.3, testaPitch: 0.05, ...(a < 1 ? stacco(a) : v.posa) };
  return { chi: "cecca", x: POSATOIO.x + 380 * s + 120 * s * s, y: POSATOIO.y - 430 * rampa(u, 0.3, 1.7) - (a < 1 ? 0 : v.dy), posa };
}

function iDue(i: Istante): Attore[] {
  const { t } = i;
  const R = roccoSta(i, [4.9, 10.1]);
  const Z = zaraSta(i, [5.3, 11]);
  // la seguono con gli occhi quando vola via, sopra le loro teste
  const via = rampa(t, parte(i) + 0.4, parte(i) + 1.6);
  // sull'involto lei si stringe appena
  const mio = i.taglio.n === INVOLTO ? rampa(i.taglio.u, 0.25, 0.6) : 0;
  return [
    att("rocco", R_RIVA, RIVA_Y, { ...R, testaYaw: lerp(-0.85, -0.2, via), testaPitch: 0.02 - 0.1 * via, gx: lerp(-0.4, 0.4, via), gy: -0.4, pena: 0.1, sorriso: 0.1 }, TRA_LE_CANNE),
    att("zara", Z_RIVA, RIVA_Y, { ...Z, yaw: 0.3, testaYaw: lerp(-0.55, 0.5, via) + 0.12 * mio, testaPitch: -0.24, gx: lerp(-0.45, 0.4, via), gy: -0.55, collo: -0.15 * mio, sorriso: 0 }),
  ];
}

export const regia: Regia = popola(rigira(dopoAttesa("s21", {
  luogo: "soglia_riva",
  fondale: "albaLavata",
  cielo: 1,
  mondoDa: 320,
  tagli: [{ fino: 3.6, primoPiano: false, fuoco: "figure" }, { fino: 6.0, primoPiano: false }, { fino: 8.25, primoPiano: false, fuoco: "figure" }, { fino: 11.85, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera(i) {
    const { n, u } = i.taglio;
    const P = POSATOIO;
    const mosse = [
      [[P.x - 80, P.y - 60, 2.1], [P.x - 70, P.y - 65, 2.25]],
      [[2830, 890, 0.7], [2850, 890, 0.73]],
      [[Z_RIVA - 30, 965, 1.6], [Z_RIVA - 60, 945, 1.75]],
      [[1100, 930, 1.1], [1420, 870, 0.82]],
    ] as const;
    if (n < VIA) {
      const [a, b] = mosse[n];
      return respiro({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u) }, i.mondo);
    }
    // stretta su di lei che resiste; poi si allarga e la lascia andare
    const k = rampa(i.t, parte(i) - 0.1, parte(i) + 1.2);
    return respiro({ x: lerp(P.x - 150, 2880, k), y: lerp(P.y - 40, 800, k), z: lerp(2.0, 0.7, k) }, i.mondo);
  },
  luce: (i) => mescolaLuce(LUCI.albaLavata, GIORNO, i.taglio.n < LAGO ? 0.15 : 0.15 + 0.3 * rampa(i.t, i.battute[2].da, i.battute[2].da + 2.5)),
  meteo: (i) => ({ vento: 0.18, nebbia: 0.2, luccichii: i.taglio.n < LAGO ? 0.1 : 0.1 + 0.9 * rampa(i.t, i.battute[2].da, quando(i.battute[2], "mille")) }),
  // da vicino c'è uno solo, la gazza e poi Zara: gli altri entrerebbero a pezzi, dai bordi
  attori: (i) => (i.taglio.n === 0 ? [gazza(i)] : i.taglio.n === INVOLTO ? iDue(i).slice(1) : [gazza(i), ...iDue(i)]),
  ombre: (i) => (i.taglio.n === INVOLTO ? [] : ombre(R_RIVA, RIVA_Y, Z_RIVA)),
}), [
  { chi: "zara", gesto: "allerta", su: "poi l'involto" },
]));
