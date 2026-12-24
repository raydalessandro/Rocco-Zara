// s08 · Il ponte (p.8): il vuoto taglia il quadro. Rocco si gira e ci si mette di traverso, schiena al vuoto: lo riempie da
// un orlo all'altro.
import { cammina, fermo } from "../../../cel/cast/rocco/moto";
import { SALTO } from "../../../cel/luoghi/canalone";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, rocco, sta, tra, uno, zara } from "./comune";

const O = SALTO.orlo;
/** Quelli sull'orlo stanno più indietro di lui. */
const P = 0.75;
function attori(i: Istante): Attore[] {
  const quando = dice(i, "Rocco non aspettò");
  if (i.taglio.n === 0) {
    // tutti sull'orlo, a guardare giù; lui dietro, che ha già capito
    const m = cammina(i.t, { da: quando - 1.4, durata: 2.4, passi: 4, yaw: 1.2 });
    return [
      rocco(i, 980 + P * m.dx, O + P * m.dy, { ...m.posa, testaYaw: 1.05, testaPitch: 0.16 + (m.posa.testaPitch ?? 0), gy: 0.5, sorriso: -0.05, pena: 0.2 }, { scala: P * m.scala, appoggia: true }),
      uno(i, "giurato", 4, 1300, O, 0, 0, { yaw: 1, testaPitch: 0.3 }, { appoggia: true, scala: P }),
      sta(i, "montanaro", 1, 1620, O, { yaw: 1.1, testaYaw: 0.95, testaPitch: 0.34, gy: 0.6, collo: -0.2 }, { bocca: "", appoggia: true, scala: P }),
      zara(i, 1440, O + 14, { yaw: 1.1, testaYaw: 1, testaPitch: 0.25, sporge: 0.6, gy: 0.5, sorpresa: 0.35, coda: 0.7, gonfia: 0.15 }, { appoggia: true, scala: P }),
    ];
  }
  // giù, sul gradino: di traverso, da un bordo all'altro
  const giu = liscio(rampa(i.t, i.taglio.da + 0.1, i.taglio.da + 1.2));
  const pianta = da(i, "Fece da ponte", 0, 0.9);
  const guarda = liscio(da(i, "Fece da ponte", 1.1, 0.8));
  return [
    rocco(i, SALTO.x, tra(SALTO.gradino - 60, SALTO.gradino, giu), {
      ...fermo(i.mondo, -1.35), yaw: -1.35, testaYaw: tra(-1.2, -0.7, guarda), testaPitch: tra(0.25, -0.05, pianta), pianta, spinta: 0.5 * pianta * (1 - 0.6 * guarda), gx: -0.2, gy: tra(0.4, -0.45, guarda), sorriso: 0.05 + 0.25 * guarda, orecchie: [0.3 - 0.2 * guarda, 0.3 - 0.2 * guarda], chiuso: 0.15 * pianta * (1 - guarda),
    }, { appoggia: true }),
    sta(i, "montanaro", 1, 1560, O, { yaw: 1.1, testaYaw: 0.95, testaPitch: 0.38, gy: 0.6, sorpresa: 0.3 }, { bocca: "", appoggia: true, scala: P }),
    zara(i, 1360, O + 14, { yaw: 1, testaYaw: 0.95, testaPitch: 0.26, gy: 0.5, gx: 0.3, sorriso: 0.2 * guarda, sorpresa: 0.3 * (1 - guarda) }, { appoggia: true, scala: P }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s08"),
    luogo: "canalone",
    mondoDa: 215,
    tagli: [{ fino: 8.55, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [1960, 862, 0.63], a: [2000, 862, 0.63], morbida: true }, { da: [2230, 860, 0.7], a: [2300, 850, 0.75], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.45 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "capisce", su: "Fece da ponte", dopo: 1 }] },
));
