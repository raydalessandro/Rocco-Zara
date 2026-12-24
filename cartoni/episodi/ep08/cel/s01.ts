// s01 · La fascia (p.1): dopo il gelo, il caldo. La fascia da vicino, due dita che la tirano. Poi l'orso di spalle, sulla
// Via, che rimpicciolisce; e si resta sulla strada vuota.
import { doppioPasso } from "../../../cel/cast/orso/posa";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio, ondeggia } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, rocco, sta, tra, zara } from "./comune";

function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) {
    const tira = liscio(da(i, "si aggiustò", -0.6, 0.8));
    const giu = liscio(da(i, "scorta", 0.1, 0.8));
    return [sta(i, "orso", 1, 2300, 1420, { fascia: 1, ritta: 1, yaw: 0.35, testaYaw: tra(0.3, 0.75, giu), testaPitch: tra(0.3, 0.02, giu), gy: tra(0.6, 0, giu), mani: [[34 + 4 * tira, -164 - 10 * tira + 2 * ondeggia(i.mondo * 2, 1), 70], null], opera: tra(1, 0.15, giu), sorriso: -0.2, triste: 0.4 }, { bocca: "" })];
  }
  // di spalle, e via: due passi e il peso si posa
  const u = i.t - dice(i, "Poi prese") + 0.6;
  const o = doppioPasso(Math.max(0, u));
  const lontano = Math.min(1, o.strada / 1500);
  const guarda = da(i, "Quella fascia", -0.5, 0.6);
  return [
    sta(i, "orso", 1, 2420 - 110 * lontano, 1330 - 140 * lontano, { fascia: 1, ritta: 0, yaw: 3, testaYaw: 3, testaPitch: 0.1, passo: o.passo, ampiezza: 1 }, { scala: 1 - 0.55 * lontano, bocca: "" }),
    zara(i, 1420, 1420, { yaw: 1.05, testaYaw: tra(1.15, 0.95, guarda), testaPitch: -0.06, gx: 0.5, gy: -0.1, coda: 0.1 }),
    rocco(i, 3560, 1420, { yaw: -1.05, testaYaw: tra(-1.25, -1.05, guarda), testaPitch: 0.04, gx: -0.5, pena: 0.35 + 0.25 * guarda, sorriso: -0.05, orecchie: [0.12, 0.12] }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s01"),
    luogo: "forterocca_dentro",
    mondoDa: 10,
    tagli: [{ fino: 9.35, primoPiano: true }, { fino: 99, primoPiano: false, sfuma: 0.8 }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2330, 1200, 2.1], a: [2320, 1000, 1.25], morbida: true }, { da: [2420, 960, 0.7], a: [2420, 940, 0.66] }]), i.mondo),
    meteo: () => ({ vento: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "malinconia", su: "fascia—", dopo: 0.3 }] },
), { quanto: 0.6 });
