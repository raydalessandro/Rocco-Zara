// s03 · Mancava un suono (p.3): il solco consumato dal doppio passo, vuoto, al centro. Rocco si ferma di lato, e ascolta.
// La stessa inquadratura torna in s25.
import { cammina } from "../../../cel/cast/rocco/moto";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, PORTA, da, rocco, tra } from "./comune";

function attori(i: Istante): Attore[] {
  const m = cammina(i.t, { da: 0.1, durata: 3.8, passi: 8, yaw: -1.1 });
  const ascolta = liscio(da(i, "Il doppio passo", -0.4, 1.4));
  const pensa = liscio(da(i, "Torna", -0.4, 0.9));
  return [
    rocco(i, 3900 + m.dx, 1400 + m.dy, {
      ...m.posa, testaYaw: tra(-1, -0.6, ascolta) - 0.35 * pensa, testaPitch: tra(0.1, 0.02, ascolta) + (m.posa.testaPitch ?? 0), testaRoll: 0.09 * ascolta * (1 - pensa), gx: tra(-0.2, 0.1, ascolta) - 0.6 * pensa, gy: 0.1 + 0.2 * pensa,
      orecchie: [-0.2 * ascolta, 0.05], pena: 0.2 + 0.35 * pensa, sorriso: 0.02 + 0.18 * pensa,
    }, { scala: m.scala }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s03"),
    luogo: "forterocca_porta",
    mondoDa: 70,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra(PORTA.da, PORTA.a, i.t / i.durata), i.mondo),
    meteo: () => ({ vento: 0.12, nebbia: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "malinconia", su: "Torna", dopo: 0.8 }], vita: 0.8 },
), { quanto: 0.3 });
