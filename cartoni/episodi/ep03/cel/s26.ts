// s26 · Due riflessi (p.17): l'acqua riempie il quadro. Il riflesso di Zara, quasi netto. Dietro passa quello di Cervara, e
// si ferma.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { alPasso, cervara, va, zara } from "./comune";

/** Dove stanno le due nell'acqua, alla fine (s27 riparte da qui). */
export const ACQUA = { zara: { x: 1610, y: 1500 }, lei: { x: 2010, y: 1450 } };
export const specchiata = (sfuma: number, onda: number) => ({ riflesso: { solo: true, forza: 0.9, sfuma, onda } });
function attori(i: Istante): Attore[] {
  const { t } = i;
  const [, dietro, solo] = i.battute;
  const da = dietro.da - 0.3;
  const m = va(t, da, 5.2, 1250);
  const siede = rampa(t, da + 5, da + 6);
  const vede = rampa(t, dietro.da + 2.2, dietro.da + 3.2) - rampa(t, solo.da + 1.6, solo.da + 2.6);
  const sporge = rampa(t, 0.4, 2);
  return [
    ...(m.d > 0 ? [cervara(i, ACQUA.lei.x + 1250 - m.d, ACQUA.lei.y, { ...alPasso(m, -1.15), inPiedi: 1 - siede, yaw: lerp(-1.15, -0.2, siede), testaYaw: lerp(-1.05, -0.1, siede), testaPitch: -0.06, sorriso: 0.1 }, specchiata(0.04, 0.12))] : []),
    zara(i, lerp(1560, ACQUA.zara.x, sporge), lerp(1660, ACQUA.zara.y, sporge), { involto: 0, yaw: 0.15, testaYaw: 0.05 + 0.3 * vede, testaPitch: 0.04, gx: 0.45 * vede, pup: 0.56, sorriso: 0.08, chiuso: batti(t, [3.4, 9.4, 18.4]), orecchie: [0.05, 0.05] }, specchiata(lerp(0.4, 0.16, rampa(t, 2, 8)), 0.18)),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "vespro_specchio",
    fondale: fondaleFilm("ep03", "s26"),
    cielo: 2,
    mondoDa: 900,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra([1720, 1000, 0.86], [1810, 1070, 1.08], i.taglio.u, true), i.mondo),
    luce: (i) => luceFilm("ep03", "s26", i.t / i.durata),
    peso: true,
    terreno: true,
    inerzia: true,
    meteo: () => ({ vento: 0.06, nebbia: 0.15 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "capisce", su: "sapeva", dopo: 0.3, forza: 0.6 }] },
);
