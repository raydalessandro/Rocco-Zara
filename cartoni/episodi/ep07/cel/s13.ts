// s13 · Non si guardò (p.10): la sera, lo specchio di ghiaccio coi fuochi dentro. Rocco passa sul bordo; il suo riflesso
// arriva fino al muso, e lui gira la testa. Lo specchio, quasi tutto il quadro, resta vuoto.
import { cammina, fermo } from "../../../cel/cast/rocco/moto";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, tra } from "./comune";
import { SPECCHIO, alloSpecchio } from "./specchio";

function attori(i: Istante): Attore[] {
  const arrivo = dice(i, "Non si guardò");
  if (i.taglio.n === 0) {
    const c = cammina(i.t, { da: 0.2, durata: arrivo + 1.5, passi: 16, yaw: -1.15 });
    const tot = cammina(999, { da: 0.2, durata: arrivo + 1.5, passi: 16, yaw: -1.15 });
    const k = SPECCHIO.scala;
    return [alloSpecchio(i, SPECCHIO.x + (c.dx - tot.dx) * k, { ...fermo(i.mondo, -1.15), ...c.posa, testaYaw: -1.05, testaPitch: 0.28 + (c.posa.testaPitch ?? 0), collo: 24, gy: 0.2, sorriso: -0.15, pena: 0.4, orecchie: [0.35, 0.35] }, tot.scala * k)];
  }
  // sta per cadergli lo sguardo sull'acqua: e la testa va dall'altra parte
  const giu = liscio(da(i, "Non si guardò", -0.2, 0.9));
  const via = liscio(da(i, "Girò la testa", -0.1, 1.5));
  const peso = da(i, "pesante", 0, 1.4);
  return [
    alloSpecchio(i, SPECCHIO.x, {
      ...fermo(i.mondo, -1.15), testaYaw: tra(-1.05, 1.45, via), testaPitch: tra(0.2 + 0.16 * giu, 0.3 + 0.16 * peso, via), collo: tra(24, 34 + 26 * peso, via),
      gx: tra(-0.3, 0.6, via), gy: tra(0.35, 0.6, via), pena: 0.5 + 0.5 * via, sorriso: -0.2 - 0.25 * via, orecchie: [0.35 + 0.35 * via, 0.35 + 0.35 * via], chiuso: 0.12 + 0.2 * peso,
    }),
  ];
}
export const regia: Regia = popola(recita({
  ...FILM("s13"),
  luogo: "conca_gelata",
  mondoDa: 250,
  tagli: [{ fino: 7.14, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [2350, 960, 0.64], a: [2500, 975, 0.66], morbida: true },
        { da: SPECCHIO.quadro, a: [SPECCHIO.quadro[0] - 20, SPECCHIO.quadro[1], SPECCHIO.quadro[2] * 0.96], morbida: true },
      ]),
      i.mondo,
    ),
  meteo: () => ({ vento: 0.05, nebbia: 0.25 }),
  attori,
}, { vita: 0.6 }), { quanto: 0.35 });
