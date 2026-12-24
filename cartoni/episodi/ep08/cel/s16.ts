// s16 · Io ho un fratello (p.13): ognuno nel suo taglio, girato verso il bordo vicino. Lei vicinissima, sulla frase; e gli
// occhi che la vorrebbero indietro. Lui più lontano, piccolo: apre la bocca, e la richiude.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { FILM, LITE, da, rocco, tra, zara } from "./comune";

function attori(i: Istante): Attore[] {
  if (i.taglio.n === 1) {
    const u = i.t - i.taglio.da;
    const apre = rampa(u, 0.9, 1.4) * (1 - rampa(u, 2.1, 2.7));
    const giu = liscio(rampa(u, 2.2, 3.4));
    return [rocco(i, LITE.rocco, LITE.y, { yaw: -0.8, siede: 1, testaYaw: tra(-0.9, -0.35, giu), testaPitch: tra(0.02, 0.36, giu), collo: 10 + 26 * giu, bocca: 0.3 * apre, pena: 0.8, gx: tra(-0.4, 0.1, giu), gy: tra(-0.05, 0.6, giu), sorriso: -0.35, orecchie: [0.25 + 0.4 * giu, 0.25 + 0.4 * giu], pup: 0.48 })];
  }
  const io = da(i, "Io ho un fratello", -0.2, 0.3);
  // la frase è uscita: la rabbia cade, restano gli occhi grandi
  const cade = liscio(da(i, "Le parole le uscirono", -0.1, 1.4));
  const via = liscio(da(i, "e non tornarono", -0.2, 1.1));
  return [
    zara(i, LITE.zara + 40, LITE.y, {
      yaw: 0.8, inPiedi: 1, ampiezza: 0, testaYaw: tra(tra(0.8, 0.9, io), 0.35, via) , testaPitch: tra(-0.12 - 0.05 * io, 0.1, cade), rabbia: tra(0.65 + 0.2 * io, 0, cade), gonfia: 0.15 * (1 - cade), gx: tra(0.35, -0.2, via), gy: tra(-0.25, 0.35, via), sorriso: tra(-0.3, -0.45, cade),
      pup: tra(0.4, 0.62, cade), orecchie: [tra(0.5, 0.35, cade), tra(0.5, 0.35, cade)], sorpresa: 0.5 * cade * (1 - via), coda: tra(0.9, 0.1, cade),
    }),
  ];
}
export const regia: Regia = recita(
  {
    ...FILM("s16"),
    luogo: "pietre_incise",
    mondoDa: 391,
    tagli: [{ fino: 7.77, primoPiano: true }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [1250, 1010, 1.5], a: [1240, 1000, 1.85], morbida: true }, { da: [1780, 910, 0.74], a: [1780, 910, 0.74] }]), i.mondo),
    meteo: (i) => ({ vento: i.taglio.n ? 0.1 : 0.35 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "malinconia", su: "e non tornarono", dopo: 0.5 }] },
);
