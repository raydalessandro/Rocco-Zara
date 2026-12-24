// s13 · Un palmo (p.13): la neve scende. Due fronti, e in mezzo un palmo d'aria. Dietro, i solchi della frenata.
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { tra } from "../../../cel/prove/pose";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm } from "../../../film/colori";
import { AL_CIELO, FUORI, RX, Y, davanti, lui, rocco, sole, zara } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s13");
const OCCHI = T.quando("Nessuno, alla terza") - 0.35;
const LARGO = T.quando("E nessuno, mai") - 0.4;
/** Rocco e il Mastino, dove si sono fermati: valgono anche per s14. */
export const POSTI = { rocco: RX - 60, mastino: 4345 } as const;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  // apre un occhio, poi tutti e due. Il corno resta dov'è
  const apre = rampa(t, OCCHI - 1.2, OCCHI - 0.3);
  const scende = rampa(t, LARGO + 1.2, LARGO + 3.4);
  const p = tra<PosaRocco>(AL_CIELO, { yaw: 1.15, testaYaw: 0.6, testaPitch: 0.02, pianta: 0.3, sorriso: 0, pena: 0.3, orecchie: [0.1, 0.1] }, 0.25 + 0.75 * scende);
  const alza = rampa(t, OCCHI + 0.5, OCCHI + 2);
  return [
    lui(i, POSTI.mastino + (n === 2 ? 70 : 0), Y, { carica: lerp(0.35, 0, alza), testaYaw: n === 1 ? -0.75 : -1, testaPitch: lerp(0.1, -0.02, alza), gy: lerp(-0.2, -0.45, alza), sorpresa: 0.4 * alza, resp: 1.3 * Math.sin(t * 2.3) }),
    rocco(i, POSTI.rocco, Y, { ...p, chiuso: Math.max(1 - apre, 0.05), resp: Math.sin(t * 2.3) }),
    ...(n === 2 ? [zara(i, FUORI.x - 60, FUORI.y, { yaw: 1, inPiedi: 1, ampiezza: 0, testaYaw: 1, testaPitch: -0.12, orecchie: [0, 0], sorriso: 0, coda: 0.2 })] : []),
  ];
}
function cose(i: Istante): Cosa[] {
  const { t } = i;
  const u = (((t - 3) % 2.73) + 2.73) % 2.73 / 2.1;
  return [
    davanti("sbuffo", { x: POSTI.mastino - 330, y: Y + 50, u: t * 0.7 + 0.5, grande: 1.7, verso: 0 }),
    ...(t > 3 ? [davanti("fiato", { x: POSTI.mastino - 475, y: Y - 465, u, verso: -1, grande: 0.8 })] : []),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "valico",
    fondale: fondaleFilm("ep12", "s13"),
    cielo: 4,
    mondoDa: 1063,
    peso: true,
    terreno: true,
    tagli: [{ fino: OCCHI, primoPiano: false }, { fino: LARGO, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false, sfuma: 0.8 }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [3790, 870, 1.15], a: [3790, 870, 1.15] },
      { da: [POSTI.mastino - 140, 750, 2.2], a: [POSTI.mastino - 140, 750, 2.2] },
      { da: [3760, 940, 0.64], a: [3760, 940, 0.64] },
    ]), i.mondo),
    luce: (i) => sole("s13", i, 2.4),
    meteo: () => ({ vento: 0.05, piena: 1 }),
    velo: (i) => ({ colore: "#f4f7fb", forza: 1 - rampa(i.t, 0.1, 2.8) }),
    attori,
    cose,
  },
  {},
);
