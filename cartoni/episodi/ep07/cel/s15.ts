// s15 · Non bastava (p.11): le corde volano, l'acqua passa. Tagli corti ma larghi, e Rocco in fondo, fermo: si sa sempre
// dov'è.
import { FALCATA_FAGOTTO } from "../../../cel/cast/fagotto/index";
import { passoDi } from "../../../cel/cast/orso/posa";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { FILM, da, dice, funi, rocco, sta, tira, tra, zara } from "./comune";

/** La corda grossa si spezza dopo «La chiave non c'era». */
const strappo = (i: Istante) => dice(i, "La chiave non c'era") + 1.5;
const tiro = (i: Istante, k: number) => (i.t < strappo(i) ? 26 * tira(i.t, k) : -70 * Math.exp(-2.5 * (i.t - strappo(i))));

function attori(i: Istante): Attore[] {
  const c = 330 * i.t;
  const rotta = rampa(i.t, strappo(i), strappo(i) + 0.2);
  const pensa = da(i, "La chiave non c'era", 0.2, 0.8);
  // fermo, in fondo: guarda l'incastro
  const lui = rocco(i, 4180, 1262, { yaw: -1.1, testaYaw: -1.05, testaPitch: 0.1 + 0.05 * pensa, gx: -0.5, sorriso: -0.25, pena: 0.6, orecchie: [0.3, 0.3], pup: 0.45 }, { scala: 0.8 });
  if (i.taglio.n === 0)
    return [
      lui,
      sta(i, "riccio", 4, 1500 + c, 1320, { yaw: 1.3, ritta: 0, seme: 1, corda: 1, passo: passoDi(c, 80) }),
      sta(i, "riccio", 5, 1240 + c, 1350, { yaw: 1.3, ritta: 0, seme: 3, corda: 1, passo: passoDi(c + 30, 80) }),
      sta(i, "fagotto", 6, 5000 - c * 0.9, 1360, { yaw: -1.3, ritta: 0, passo: passoDi(c * 0.9, FALCATA_FAGOTTO) }),
      sta(i, "capocava", 1, 2420, 1300, { yaw: 0.8, testaYaw: 0.9, testaPitch: -0.15, sorpresa: 0.4 }),
    ];
  const d = tiro(i, 0);
  return [
    lui,
    sta(i, "stambecco", 3, 1960 - d, 1300, { yaw: -1, testaYaw: 0.4, testaPitch: 0.1, seme: 2, spinge: 1 - 0.5 * rotta, sorpresa: rotta }),
    zara(i, 2400 - d, 1330, { inPiedi: 1, yaw: -1.1, testaYaw: 0.5, frena: 1 - 0.7 * rotta, testaPitch: 0.05, orecchie: [0.8, 0.8], coda: 0.8, rabbia: 0.25 * (1 - rotta), sorpresa: rotta, gonfia: 0.4 }),
    sta(i, "capocava", 1, 2090 - d, 1400, { yaw: 0.5, testaYaw: 0.8, mani: [[-6, -110, 60], [14, -104, 62]], china: -0.2, sorpresa: rotta }),
  ];
}
function cose(i: Istante): Cosa[] {
  if (i.taglio.n === 0) return [];
  const d = tiro(i, 0);
  const u = Math.max(0, i.t - strappo(i));
  // da loro al palo dall'altra parte dell'acqua; poi il capo rotto vola via
  const capo: [number, number] = u ? [tra(3800, 2760, 1 - Math.exp(-2.4 * u)), Math.min(1330, 1150 - 420 * u + 900 * u * u)] : [3944, 1190];
  return [funi([[1990 - d, 1090, 2410 - d, 1180], [2410 - d, 1180, ...capo]], u ? 0 : 1, "dietro")];
}
export const regia: Regia = recita({
  ...FILM("s15"),
  luogo: "argine",
  mondoDa: 290,
  voluti: [{ da: 4.2, a: 5, perche: "la corda si spezza" }],
  tagli: [{ fino: 1.77, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [2900, 920, 0.63], a: [3060, 920, 0.65] }, { da: [3060, 960, 0.68], a: [3080, 950, 0.72] }]), i.mondo * 1.6),
  meteo: () => ({ vento: 0.45, nebbia: 0.25, piena: 0.85 }),
  attori,
  cose,
});
