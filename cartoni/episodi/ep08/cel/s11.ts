// s11 · Una parola sbagliata (p.10): le due schiene, piccole e basse, il buio sopra. Giù un filo di strada. La camera sta
// ferma per tutta la pausa.
import { POSTI } from "../../../cel/luoghi/orlo_ciglio";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, rocco, tra, zara } from "./comune";

function attori(i: Istante): Attore[] {
  const giu = da(i, "Chissà", -0.8, 0.8);
  const lei = liscio(da(i, "pesa di più", 0.3, 1.1));
  const via = liscio(da(i, "Certe domande", -0.2, 1.4));
  const n = Math.PI;
  return [
    zara(i, POSTI.zara + 130, POSTI.y, { yaw: 2.85, testaYaw: tra(2.75, 1.9, lei * (1 - via)), testaPitch: 0.06, coda: 0.05 }),
    rocco(i, POSTI.rocco - 40, POSTI.y, { yaw: -n + 0.3, testaYaw: tra(-n + 0.25, -n + 0.55, giu), testaPitch: 0.12 + 0.12 * giu, siede: 1, pena: 0.4, orecchie: [0.2 + 0.1 * giu, 0.2 + 0.1 * giu] }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s11"),
    luogo: "orlo_ciglio",
    mondoDa: 290,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra([2380, 860, 0.64], [2380, 858, 0.655], i.t / i.durata), i.mondo),
    meteo: () => ({ vento: 0.2 }),
    attori,
  },
  { vita: 0.6 },
));
