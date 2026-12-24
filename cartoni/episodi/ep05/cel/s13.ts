// s13 · Il molo si siede (p.7): lontano, di fronte, fermissimo. Il molo ha tutto il quadro per sedersi; Rocco scende con lui.
import { ACQUA_BASSA, MAESTRO } from "../../../cel/luoghi/conca_molo_vuoto";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { clamp, lerp, liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { SUL_MOLO, alla, detta, leonessa, muto, rocco, zara } from "./comune";

/** Quanto è caduto: si inclina sul verso lungo, ci pensa, poi un pezzo alla volta. */
const cade = (i: Istante): number => lerp(0.14, 0.4, liscio(rampa(i.t, 0.3, detta(i, "L'impalcatura").a + 0.3))) + 0.6 * clamp((i.t - alla(i, "Poi il molo") - 0.4) / (detta(i, "Poi il molo").a + 0.8 - alla(i, "Poi il molo") - 0.4));
function attori(i: Istante): Attore[] {
  const u = cade(i);
  const giu = liscio(clamp((u - 0.47) / 0.17));
  const guarda = rampa(u, 0.4, 0.55);
  const bagna = rampa(u, 0.52, 0.64);
  return [
    // chi era sul molo sta già sulla banchina
    leonessa(i, 420, 1246, { yaw: 0.9, testaYaw: 0.9, testaPitch: 0.02 }),
    muto(i, 700, 1240, { seme: 1, yaw: 1, sorpresa: 0.6 * guarda }),
    muto(i, 860, 1262, { seme: 2, yaw: 0.9, sorpresa: 0.7 * guarda }),
    muto(i, 1030, 1240, { seme: 3, yaw: 1.1, sorpresa: 0.5 * guarda }),
    zara(i, 1150, 1290, { yaw: 0.8, testaYaw: 0.85, orecchie: [0.4 * guarda, 0.4 * guarda] }),
    rocco(i, lerp(MAESTRO.x + 330, ACQUA_BASSA.x, giu), lerp(SUL_MOLO, ACQUA_BASSA.y, giu), {
      yaw: -0.95, testaYaw: lerp(-0.9, -0.55, guarda), testaPitch: lerp(0.18, 0.24, guarda), gx: lerp(-0.4, 0.3, guarda), gy: lerp(-0.6, 0.6, guarda), acqua: 96 * bagna, bagnato: 0.4 * bagna,
      orecchie: [0.65 * guarda, 0.65 * guarda], sorriso: -0.2, pena: 0.8 * guarda, pianta: 0.5 * (1 - giu), pup: 0.42,
    }, { appoggia: false }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "conca_molo_vuoto",
    fondale: "giorno",
    cielo: 7,
    mondoDa: 380,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: () => ({ x: 2280, y: 910, z: 0.615 }),
    luce: (i) => luceFilm("ep05", "s13", i.t / i.durata),
    meteo: () => ({ vento: 0.2, piena: 1 }),
    attori,
    cose: (i) => [{ tipo: "crollo", piano: "dietro", dati: { u: cade(i), durata: 9 } }],
  },
  { vita: 0.5 },
));
