// s03 · Mancava un suono (p.3): il solco consumato dal doppio passo, vuoto, al centro. Rocco si ferma di lato, e ascolta.
// La stessa inquadratura di s25.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { ALBA, alPasso, da, rocco, tra } from "./comune";

/** Il quadro che torna in s25. */
export const PORTA_DA = [2300, 905, 0.68] as const;
export const PORTA_A = [2300, 915, 0.71] as const;

function attori(i: Istante): Attore[] {
  const m = alPasso(i.t, { da: 0.2, durata: 3.4, passi: 3, yaw: -0.95 }, 1, 0.4, 0.7);
  const ascolta = liscio(da(i, "Il doppio passo", -0.4, 1.4));
  const pensa = da(i, "Torna", -0.4, 0.8);
  return [
    rocco(i, 3480 - Math.abs(m.d ?? 0), 1390, {
      ...m.posa, yaw: -0.95, testaYaw: tra(-0.9, -0.62, ascolta) - 0.25 * pensa, testaPitch: tra(0.1, 0.02, ascolta), testaRoll: 0.09 * ascolta * (1 - pensa), gx: tra(-0.2, 0.1, ascolta) - 0.6 * pensa, gy: 0.1 + 0.2 * pensa,
      orecchie: [-0.2 * ascolta, 0.05], pena: 0.2 + 0.35 * pensa, sorriso: 0.02 + 0.18 * pensa,
    }),
  ];
}
export const regia: Regia = recita(
  {
    ...ALBA,
    luogo: "forterocca_porta",
    mondoDa: 70,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra([...PORTA_DA], [...PORTA_A], i.t / i.durata), i.mondo),
    meteo: () => ({ vento: 0.12, nebbia: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "malinconia", su: "Torna", dopo: 0.8 }], vita: 0.8 },
);
