// s13 sul set · Un palmo (p.13): la camera non si muove mai. La neve scende, due fronti, e in mezzo un palmo d'aria.
// Dietro il Mastino, i solchi della frenata. Tutto il movimento delle scene prima serve a questa.
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { tra } from "../../../cel/prove/pose";
import { AL_CIELO, lui, rocco, sole, zara } from "../cel/duello";
import { tempi } from "../../ep11/cel/tempi";
import { ROCCO, VERSO_LUI, VERSO_ROCCO, ZARA, fra, nelMondo, sulSet } from "./comune";

const T = tempi("ep12", "s13");
const OCCHI = T.quando("Nessuno, alla terza") - 0.35;
const LARGO = T.quando("E nessuno, mai") - 0.4;
const [R, M] = [ROCCO[0] - 60, 400];

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  // apre un occhio, poi tutti e due. Il corno resta dov'è
  const apre = rampa(t, OCCHI - 1.2, OCCHI - 0.3);
  const scende = rampa(t, LARGO + 1.2, LARGO + 3.4);
  const p = tra<PosaRocco>(AL_CIELO, { yaw: 1.15, testaYaw: 0.95, testaPitch: 0.02, pianta: 0.3, sorriso: 0, pena: 0.3, orecchie: [0.1, 0.1] }, 0.25 + 0.75 * scende);
  const alza = rampa(t, OCCHI + 0.5, OCCHI + 2);
  return [
    lui(i, M + (n === 2 ? 190 : 0), 0, { carica: lerp(0.35, 0, alza), yaw: VERSO_ROCCO, testaYaw: -1.36, testaPitch: lerp(0.1, -0.02, alza), gy: lerp(-0.2, -0.45, alza), sorpresa: 0.4 * alza, resp: 1.3 * Math.sin(t * 2.3) }),
    // nel primo piano del cane il muso di Rocco, più avanti, coprirebbe il suo
    ...(n === 1 ? [] : [rocco(i, R, 0, { ...p, yaw: VERSO_LUI, testaYaw: (p.testaYaw ?? 0) + 0.3, chiuso: Math.max(1 - apre, 0.05), resp: Math.sin(t * 2.3) })]),
    ...(n === 2 ? [zara(i, ZARA[0] - 520, ZARA[1] - 40, { yaw: 1.35, inPiedi: 1, ampiezza: 0, testaYaw: 1.5, testaPitch: -0.12, orecchie: [0, 0], sorriso: 0, coda: 0.2 })] : []),
  ];
}
const DUE = fra(R, M);
const MOSSE = [
  DUE.campo("coraggio", { tra: 0.27, testa: 0.42, sopra: 0, alto: 0.42, lente: 2100, stringe: 1, fuori: -6 }),
  DUE.controcampo("coraggio", 1, { testa: 0.6, stringe: 1, fuori: 42, posto: 0.4, alto: 0.46 }),
  DUE.campo("quiete", { tra: 0.28, testa: 0.2, sopra: 60, alto: 0.44, lente: 1900, stringe: 1, fuori: -8, posto: 0.62 }),
];
export const regia: Regia = sulSet("s13", {
  mondoDa: 1063,
  tagli: [{ fino: OCCHI }, { fino: LARGO }, { fino: 99, sfuma: 0.8 }],
  obiettivo: (i) => MOSSE[i.taglio.n].a(0),
  sfoca: (i) => [2, 4, 1][i.taglio.n],
  luce: (i) => sole("s13", i, 2.4),
  lunga: 2.1,
  meteo: () => ({ vento: 0.05, piena: 1 }),
  velo: (i) => ({ colore: "#f4f7fb", forza: 1 - rampa(i.t, 0.1, 2.8) }),
  attori,
  cose: (i, o) => (i.t > 3 && i.taglio.n !== 1 ? [nelMondo(o, "fiato", [M - 480, 470, 60], { u: ((((i.t - 3) % 2.73) + 2.73) % 2.73) / 2.1, verso: -1, grande: 0.8 })] : []),
});
