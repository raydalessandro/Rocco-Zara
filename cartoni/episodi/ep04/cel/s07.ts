// s07 · Dal bordo (p.4): le zampe di Zara partono e si fermano; poi una tana cede, e lei non si ferma più.
import { TANE } from "../../../cel/luoghi/rive_basse";
import { passoZara } from "../../../cel/cast/zara/posa";
import { perTaglio, respiro, scossa } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { passoLince } from "../../../cel/cast/lince/posa";
import { type Attore, NOTTE, argine, linceFerma, ombra, pausa, pelo, scena, zaraFerma } from "./comune";

const { b } = scena("s07");
const [guarda, forestiera, cede] = b;
const SOLA = pausa(guarda, forestiera);
const TANA = pausa(forestiera, cede);
export const CROLLA = lerp(cede.da, cede.a, 0.3);
const VIA = lerp(cede.da, cede.a, 0.72);
const X = 2720;
const PIENA = 0.64;
/** La zampa parte e torna giù: `forza` quanto ci è andata vicina. */
const provaci = (t: number, a: number, forza = 1) => forza * rampa(t, a, a + 0.35) * (1 - rampa(t, a + 0.6, a + 0.95));

export const regia: Regia = {
  luogo: "rive_basse",
  fondale: "notteTempesta",
  cielo: 9,
  tagli: [
    { fino: SOLA, primoPiano: false },
    { fino: TANA, primoPiano: false },
    { fino: VIA, primoPiano: false },
    { fino: 99, primoPiano: false },
  ],
  camera(i) {
    const c = perTaglio(i, [
      { da: [2760, 985, 1.25], a: [2790, 985, 1.36], morbida: true },
      { da: [3000, 930, 0.8], a: [2960, 930, 0.74], morbida: true },
      { da: [3240, 1230, 1.5], a: [3250, 1240, 1.6], morbida: true },
      { da: [2900, 960, 0.9], a: [3300, 960, 0.9], morbida: true },
    ]);
    return scossa(respiro(c, i.mondo), i.t, CROLLA, 9, 0.8);
  },
  luce: () => NOTTE,
  meteo: () => ({ vento: 0.45, piena: PIENA }),
  attori(i): Attore[] {
    const { t } = i;
    const y = argine(X);
    const Z = zaraFerma(i, 1, [2.4, 5.6, 9.3, 12.1]);
    const una = provaci(t, guarda.da + 1.6) + provaci(t, guarda.a - 0.9, 0.8);
    if (i.taglio.n === 0) return [{ chi: "zara", x: X + 16 * una, y, posa: { ...Z, alza: 0.4 * una, testaPitch: 0.2 - 0.05 * una, gy: 0.35, sporge: 0.12 * una, orecchie: [Z.orecchie[0] - 0.15, Z.orecchie[1] - 0.15] } }];
    const passa = (x0: number, v: number, seme: number, da: number, porta?: "cucciolo" | "cesta"): Attore => {
      const x = x0 + v * Math.max(0, t - da);
      const s = Math.sign(v) as 1 | -1;
      return { chi: "lince", x, y: argine(x) - 12, posa: { ...linceFerma(i, s, seme, [9.6]), porta, yaw: 1.15 * s, testaYaw: s, corsa: 0.3, passo: passoLince(Math.abs(x - x0) / 0.91, 0.3) + seme } };
    };
    if (i.taglio.n === 1) {
      // le passano accanto, sanno tutti dove andare; lei li segue con gli occhi e abbassa un poco la testa
      const segue = rampa(t, SOLA + 1, SOLA + 3.2);
      const giu = rampa(t, forestiera.a - 2, forestiera.a - 0.8);
      const y1 = pelo(PIENA) + 4;
      return [
        passa(2350, 250, 6, SOLA + 0.1, "cucciolo"),
        { chi: "lontra", x: 3230 + 45 * (t - SOLA), y: y1, posa: { nuota: 1, seme: 1, yaw: 1, testaYaw: 0.9 } },
        { chi: "lontra", x: 4130 - 30 * (t - SOLA), y: y1, posa: { nuota: 1, seme: 3, yaw: -1, testaYaw: -0.9 } },
        { chi: "zara", x: X, y: y + 10, posa: { ...Z, testaYaw: lerp(0.2, 0.95, segue), testaPitch: 0.24 * giu, gy: 0.4 * giu, coda: 0.3 - 0.25 * giu, orecchie: [0.4 * giu, 0.35 * giu] } },
      ];
    }
    const trema = rampa(t, CROLLA, CROLLA + 0.3);
    const piccola: Attore = { chi: "lontra", x: 3130, y: pelo(PIENA) + 4 - 16 * trema, scala: 0.72, posa: { nuota: 1, seme: 5, yaw: 0.35, testaYaw: lerp(0.1, 0.6, trema), testaPitch: -0.15 * trema, sorpresa: trema, bocca: 0.7 * rampa(t, CROLLA + 0.45, CROLLA + 0.55) * (1 - rampa(t, CROLLA + 1.0, CROLLA + 1.2)), chiuso: batti(t, [CROLLA + 1.8]) } };
    if (i.taglio.n === 2) return [piccola];
    const u = Math.max(0, t - VIA - 0.15);
    const strada = 560 * u * Math.min(1, 0.35 + u * 1.4);
    const x = X + strada;
    return [piccola, { chi: "zara", x, y: argine(x), posa: { ...Z, yaw: 1.2, testaYaw: 1.1, testaPitch: 0.05, corsa: 1, passo: passoZara(strada / 0.93, 1) + 0.01, coda: 0.9, orecchie: [0.3, 0.3] } }];
  },
  ombre: (i) => (i.taglio.n < 2 ? [ombra(X, argine(X), 210)] : []),
  cose: (i) => (i.taglio.n < 2 ? [] : [{ tipo: "frana", piano: "dietro", dati: { x: TANE[0].x + 112, y: TANE[0].y - 150, fondo: pelo(PIENA) - 2, u: rampa(i.q, CROLLA, CROLLA + 1.5) } }]),
};
