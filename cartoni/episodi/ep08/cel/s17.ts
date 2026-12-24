// s17 · A un litigio di distanza (p.13): largo e fermo. Tre passi di Zara, e si ferma. Tra i due una striscia di pietra
// vuota: è la cosa più grande del quadro.
import { FALCATA, passoZara } from "../../../cel/cast/zara/posa";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, LITE, da, dice, rocco, tra, zara } from "./comune";

const S = 0.8;
function attori(i: Istante): Attore[] {
  // uno, due, tre: un passo per volta
  const via = dice(i, "tre passi") - 0.3;
  const passi = [0, 1, 2].reduce((s, n) => s + liscio(rampa(i.t, via + n * 0.8, via + n * 0.8 + 0.6)), 0);
  const d = passi * FALCATA.cammino * 0.5 * S;
  const vivo = i.t > via && i.t < via + 2.4 ? Math.min(1, (i.t - via) * 3, (via + 2.4 - i.t) * 3) : 0;
  const cala = liscio(da(i, "Restarono così", 0, 2));
  const guarda = liscio(da(i, "di distanza", 0.6, 1.2));
  return [
    rocco(i, LITE.rocco + 330, LITE.y, { yaw: -0.8, siede: 1, testaYaw: tra(-0.85, -0.3, cala) - 0.3 * guarda * (1 - cala), testaPitch: tra(0.08, 0.32, cala), gy: 0.5 * cala, pena: 0.75, sorriso: -0.3, collo: 22 * cala, orecchie: [0.3 + 0.25 * cala, 0.3 + 0.25 * cala] }, { scala: S }),
    zara(i, LITE.zara - 330 - d, LITE.y, {
      yaw: -1.35, testaYaw: tra(-1.4, -1.65, cala), testaPitch: tra(-0.04, 0.16, cala), inPiedi: 1, passo: passoZara(d / S) + 0.001, ampiezza: vivo, coda: tra(0.8 + 0.5 * Math.sin(i.t * 4.4), 0.35 + 0.18 * Math.sin(i.t * 2.6), cala), orecchie: [0.45, 0.45], sorriso: -0.3, rabbia: 0.3 * (1 - cala),
    }, { scala: S }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s17"),
    luogo: "pietre_incise",
    mondoDa: 405,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra([1610, 900, 0.62], [1610, 900, 0.62], i.t / i.durata), i.mondo),
    meteo: () => ({ vento: 0.45 }),
    attori,
  },
  { vita: 0.6 },
), { quanto: 0.2 });
