// s13 · Tiepida (p.11): la lastra in ombra. Zara ci posa la zampa, la toglie, la riposa. Guarda Rocco. Nessuno parla.
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { FILM, rocco, tra, zara } from "./comune";

/** Posata, tolta, riposata. */
const giu = (t: number) => liscio(rampa(t, 0.6, 1.1)) - liscio(rampa(t, 1.9, 2.15)) + liscio(rampa(t, 2.7, 3.3));
function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) return [];
  const u = i.t - i.taglio.da;
  const lui = liscio(rampa(u, 0.3, 1));
  const lei = liscio(rampa(u, 0.1, 0.8));
  return [
    rocco(i, 2830, 1235, { yaw: -0.75, testaYaw: -0.72, testaPitch: 0.24 - 0.04 * lui, collo: 34, gx: -0.35, gy: 0.35, sorriso: 0.1 + 0.2 * lui, pup: 0.57 }),
    zara(i, 2090, 1255, { yaw: 0.6, testaYaw: tra(0.45, 0.8, lei), testaPitch: tra(0.2, -0.16, lei), tocca: 1, scorre: 0.4, gx: tra(0.2, 0.5, lei), gy: tra(0.6, -0.35, lei), sorpresa: 0.35 * lei, pup: 0.6 }),
  ];
}
const cose = (i: Istante): Cosa[] =>
  i.taglio.n ? [] : [{ tipo: "zampa", piano: "davanti", dati: { x: 2180, y: 1410 - 70 * (1 - giu(i.t)), angolo: 0.45, alza: 1 - giu(i.t), preme: 0.5 * giu(i.t), scala: 1.2 } }];
export const regia: Regia = popola(recita(
  {
    ...FILM("s13"),
    // la lastra è all'ombra: stesso giorno, un velo più freddo
    luce: (i) => mescolaLuce(luceFilm("ep08", "s13", i.t / i.durata), LUCI.albaFredda, 0.4),
    luogo: "pietre_incise_lastra",
    mondoDa: 335,
    tagli: [{ fino: 3.77, primoPiano: true }, { fino: 99, primoPiano: false, sfuma: 0.5 }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2260, 1380, 1.35], a: [2250, 1375, 1.42] }, { da: [2440, 880, 0.88], a: [2440, 870, 0.93] }]), i.mondo),
    meteo: () => ({ vento: 0.08 }),
    attori,
    cose,
  },
  { gesti: [{ chi: "rocco", gesto: "tenerezza", su: "Nessuno lo disse", dopo: 0.4, forza: 0.7 }] },
), { quanto: 0.4 });
