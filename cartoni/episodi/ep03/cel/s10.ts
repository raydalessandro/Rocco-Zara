// s10 · Ancora pioggia (p.7): Rocco dal basso, che guarda lontano. Poi Cervara, che guarda lui e se lo tiene.
import { POSE } from "../../../cel/cast/rocco/moto";
import { PIANO } from "../../../cel/luoghi/rivalba";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { cervara, quando, rocco } from "./comune";

function attori(i: Istante): Attore[] {
  const { t } = i;
  const [, lui, si] = i.battute;
  if (i.taglio.n === 0) {
    // guarda dove è sparito il camoscio; poi, piano, le due
    const giu = rampa(t, quando(lui, "Voi due") - 0.4, quando(lui, "Voi due") + 0.4);
    return [rocco(i, 5560, PIANO, { ...POSE.dalBasso, yaw: 0.6, testaYaw: lerp(0.65, 0.1, giu), testaPitch: lerp(0.18, 0.32, giu), gx: lerp(0.4, -0.45, giu), gy: lerp(-0.1, 0.6, giu), sorriso: lerp(0.2, 0.5, giu) })];
  }
  const v = rampa(t, si.da + 0.1, si.da + 1.1);
  const tiene = rampa(t, quando(si, "Se lo tenne") - 0.2, quando(si, "Se lo tenne") + 0.9);
  return [cervara(i, 5240, PIANO, { yaw: 0.3, testaYaw: lerp(lerp(-0.6, 0.65, v), 0.3, tiene), testaPitch: lerp(-0.1 * v, 0.1, tiene), gx: lerp(lerp(-0.4, 0.5, v), 0, tiene), gy: lerp(-0.4 * v, 0.55, tiene), sorriso: lerp(0.05, -0.05, tiene), orecchie: [0.15 * tiene, 0.15 * tiene] })];
}
export const regia: Regia = recita(
  {
    luogo: "rivalba",
    fondale: fondaleFilm("ep03", "s10"),
    cielo: 3,
    mondoDa: 262,
    tagli: [{ fino: 7.1, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [5440, 600, 1.0], a: [5430, 570, 1.12], morbida: true }, { da: [5250, PIANO - 390, 1.5], a: [5250, PIANO - 410, 1.75], morbida: true }]), i.mondo),
    luce: (i) => luceFilm("ep03", "s10", i.t / i.durata),
    peso: true,
    terreno: true,
    meteo: () => ({ vento: 0.15, nebbia: 0.1, luccichii: 0.6 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "tenerezza", su: "Voi due", dopo: 0.2, forza: 0.7 }, { chi: "cervara", gesto: "malinconia", su: "Se lo tenne", dopo: 0.2, forza: 0.7 }] },
);
