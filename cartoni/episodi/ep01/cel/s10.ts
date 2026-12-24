// s10 · La gazza (p.6): non guarda lei, guarda l'involto. Poi qualcosa brilla, e addio alla frase.
import { molla } from "../../../cel/inserti/posatoio";
import { aScatti, stacco, volo } from "../../../cel/cast/cecca/gesti";
import type { PosaCecca } from "../../../cel/cast/cecca/posa";
import type { PosaZara } from "../../../cel/cast/zara/posa";
import { POSATOIO, luogo } from "../../../cel/luoghi/soglia_riva";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { clamp, lerp, liscio, rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { dopoAttesa } from "../attese";
import { ciglia, quando } from "./incontro";
import { ombra, rumore, vita, zara } from "./zara_sola";
import { luceDi, rigira } from "./rigiro";

/** Prima beve, sull'orlo del lago; poi si è voltata verso il ramo. */
const BEVE = { x: 1370, y: 1262 } as const;
const LEI = { x: 1700, y: luogo.terra(1700) + 24 } as const;
const COSA = { x: 2420, y: 1300 } as const;

/** I momenti: il luccichio e i due frulli del copione, coi tempi veri. */
function momenti(i: Istante) {
  const [, tu, scatto] = i.battute;
  const vede = quando(tu, "aspetta");
  const parte = scatto.da - 0.45;
  const prende = quando(scatto, "il luccichio") + 0.1;
  return { tu, scatto, vede, brilla: rumore(tu, (8.4 - 5.8) / 3), parte, prende, via: prende + 0.55 };
}

function cecca(i: Istante): { x: number; y: number; posa: PosaCecca } {
  const { t } = i;
  const M = momenti(i);
  const vivo: PosaCecca = { resp: Math.sin(t * 3.1), chiuso: ciglia(i, "cecca", [1.6, 4.1, 5.9]), bocca: i.bocca("cecca"), tesoro: 0 };
  if (t < M.parte) {
    // fino a «aspetta» gli occhi stanno sull'involto, giù a sinistra; poi scattano dall'altra parte
    const testa = aScatti(t, [
      [0, { testaYaw: -0.75, testaRoll: -0.1, testaPitch: 0.2, gx: -0.3, gy: 0.5 }],
      [2.2, { testaYaw: -0.45, testaRoll: -0.4, testaPitch: 0.24, gx: -0.3, gy: 0.65 }],
      [3.6, { testaYaw: -0.95, testaRoll: 0.2, testaPitch: 0.3, gx: -0.2, gy: 0.65 }],
      [M.tu.da - 0.35, { testaYaw: -0.55, testaRoll: -0.12, testaPitch: 0.14, gx: -0.3, gy: 0.4, furba: 0.8 }],
      [M.vede, { testaYaw: 0.75, testaRoll: 0, testaPitch: 0.3, gx: 0.4, gy: 0.6, sorpresa: 1, pup: 0.8, cresta: 1 }],
      [M.brilla + 0.15, { testaYaw: 0.95, testaRoll: 0.3, testaPitch: 0.38, gx: 0.45, gy: 0.7, sorpresa: 0.8, pup: 0.88, cresta: 0.8 }],
    ]);
    const gira = rampa(t, M.vede + 0.1, M.vede + 0.4);
    return { ...POSATOIO, posa: { ...vivo, yaw: lerp(-0.7, 0.9, gira), ...testa, busto: 0.1 + 0.3 * gira, coda: 0.12 + 0.25 * gira } };
  }
  if (t < M.prende) {
    // giù in un colpo
    const u = (t - M.parte) / (M.prende - M.parte);
    const s = clamp((u - 0.2) / 0.72);
    const p = u < 0.6 ? stacco(u / 0.6) : { busto: 0.95, ali: 1 - rampa(u, 0.8, 1) * 0.6, colpo: 0.6, raccolte: 1 - rampa(u, 0.65, 0.95), ventaglio: 1, coda: 0.3 };
    return { x: lerp(POSATOIO.x, COSA.x - 74, s), y: lerp(POSATOIO.y, COSA.y - 2, liscio(s)) - 30 * Math.sin(Math.PI * s), posa: { yaw: 1.15, testaYaw: 1.15, testaPitch: 0.5, pup: 0.88, gy: 0.6, ...p } };
  }
  if (t < M.via) {
    const g = 1 - rampa(t, M.prende + 0.16, M.via - 0.05);
    return { x: COSA.x - 74, y: COSA.y - 2, posa: { ...vivo, bocca: 0, yaw: 1.3, testaYaw: 1.3, testaPitch: 0.95 * g, busto: lerp(0.45, 0.95, g), giu: 0.9 * g, coda: 0.5 + 0.3 * g, preda: t > M.prende + 0.14 ? 1 : 0 } };
  }
  // via, bassa sopra il canneto, verso sud
  const u = t - M.via;
  const v = volo(u);
  const k = Math.max(0, u - 0.25);
  const s = u < 0.7 ? stacco(u / 0.7) : v.posa;
  return { x: COSA.x - 74 + 235 * k, y: COSA.y - 600 * rampa(u, 0.2, 1.9) - v.dy * rampa(u, 0.7, 1.1) - 10 * k, posa: { yaw: 1.3, testaYaw: 1.3, testaPitch: 0.03, preda: 1, rollio: -0.06, ...s } };
}
/** Vola via anche in profondità: si fa piccola. */
const quantoLontana = (i: Istante, t: number) => lerp(1, 0.32, rampa(t, momenti(i).via + 0.5, momenti(i).via + 5));

function lei(i: Istante): PosaZara {
  const { t } = i;
  const M = momenti(i);
  const E = vita(i, [13.9, 16.6]);
  // beve; sente che qualcuno la guarda; alza il muso
  const beve = 1 - rampa(t, 1.9, 2.8);
  const segue = rampa(t, M.parte + 0.1, M.parte + 0.6);
  const lontano = rampa(t, M.via + 0.2, M.via + 1.2);
  const dubbio = rampa(t, M.scatto.a - 1.6, M.scatto.a - 0.8);
  if (i.taglio.n === 0) {
    // il muso nell'acqua; poi su, e si gira a guardare chi c'è
    const gira = rampa(t, 2.3, 3.0);
    return {
      ...E, inPiedi: 1, yaw: -1.1, testaYaw: lerp(-1.05, 0.35, gira), collo: -1 * beve + 0.2 * gira, testaPitch: 0.5 * beve + (beve > 0.95 ? Math.sin(t * 9) * 0.05 : 0) - 0.12 * gira,
      gx: lerp(-0.3, 0.45, gira), gy: lerp(0.5, -0.45, gira), chiuso: 0.35 * beve, orecchie: [0.25 * beve, 0.25 * beve], coda: 0.25,
    };
  }
  return {
    ...E,
    inPiedi: 1,
    yaw: 1.05,
    testaYaw: lerp(0.95, 0.85, 1 - beve),
    collo: -0.95 * beve + 0.35 * (1 - beve) * (1 - segue * (1 - lontano)),
    testaPitch: 0.45 * beve + (beve > 0.95 ? Math.sin(t * 9) * 0.05 : 0) + (1 - beve) * lerp(lerp(-0.26, 0.12, segue), -0.12, lontano),
    gx: 0.4,
    gy: lerp(0.4, lerp(lerp(-0.7, 0.4, segue), -0.3, lontano), 1 - beve),
    testaRoll: E.testaRoll! + 0.14 * dubbio,
    orecchie: [E.orecchie[0] + 0.2 * beve + 0.3 * segue * (1 - lontano), E.orecchie[1] + 0.2 * beve],
    sorpresa: 0.5 * segue * (1 - lontano),
    coda: 0.25,
    pup: 0.48,
  };
}

export const regia: Regia = popola(rigira(dopoAttesa("s10", {
  luogo: "soglia_riva",
  cielo: 5,
  tagli: [
    { fino: 3.3 },
    { fino: 4.55, fuoco: "terra", primoPiano: false },
    { fino: 5.95, fuoco: "figure", primoPiano: false },
    { fino: 9.6, fuoco: "terra", primoPiano: false },
    { fino: 10.7, fuoco: "terra", primoPiano: false },
    { fino: 13.3, primoPiano: false },
    { fino: 99, primoPiano: false },
  ],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1760, 960, 0.84], a: [1800, 950, 0.92], morbida: true },
        { da: [2180, 640, 2.5], a: [2175, 645, 2.7] },
        // quello che guarda lei: le foglie, il cordino
        { da: [LEI.x - 20, LEI.y - 185, 4.0], a: [LEI.x - 24, LEI.y - 190, 4.9], morbida: true },
        { da: [2190, 640, 2.6], a: [2215, 640, 2.85], morbida: true },
        // tra i sassi, giù
        { da: [COSA.x + 10, COSA.y - 4, 3.5], a: [COSA.x + 5, COSA.y - 2, 3.9] },
        { da: [2100, 985, 0.98], a: [2180, 1000, 1.04], morbida: true },
        { da: [2130, 920, 0.95], a: [2360, 890, 0.82], morbida: true },
      ]),
      i.mondo,
    ),
  luce: luceDi("s10"),
  meteo: () => ({ vento: 0.3, luccichii: 0.6 }),
  attori(i): Attore[] {
    const n = i.taglio.n;
    const c = cecca(i);
    const via = momenti(i).parte;
    const g: Attore = { chi: "cecca", x: c.x, y: c.y + (i.t < via ? molla(i.t - momenti(i).vede) * 0.12 : 0), scala: quantoLontana(i, i.t), posa: c.posa };
    const z = n ? zara(LEI.x, LEI.y, lei(i)) : zara(BEVE.x, BEVE.y, lei(i));
    if (n === 1 || n === 3) return [g];
    if (n === 4) return [];
    if (n === 2) return [z];
    return n === 6 ? [g, z] : [z, g];
  },
  ombre(i) {
    const c = cecca(i);
    const M = momenti(i);
    const terra = i.q > M.parte + 0.3 && i.q < M.via + 0.8 ? [{ x: c.x, y: COSA.y + 6, a: 90, b: 14, forza: 0.55 * clamp(1 - (COSA.y - c.y) / 300) }] : [];
    const { x, y } = i.taglio.n ? LEI : BEVE;
    return [...ombra(x, y, 250), ...terra];
  },
  cose(i) {
    const M = momenti(i);
    return i.taglio.n === 4 || i.taglio.n === 5 ? [{ tipo: "luccichio", piano: "dietro", dati: { ...COSA, u: i.q - M.brilla, resta: i.q < M.prende + 0.12 ? 1 : 0 } }] : [];
  },
}), [
  { chi: "zara", gesto: "dubbio", su: "senza finire", dopo: 0.3 },
]));
