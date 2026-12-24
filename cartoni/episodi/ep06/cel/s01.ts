// s01 · Il mercato dell'Orlo (p.2): prima si sente, poi si vede. I banchi piccoli sul filo della roccia, il mare in fondo.
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { gracchi, luceDi, muto } from "./comune";

export const regia: Regia = popola(recita(
  {
    luogo: "orlo",
    ...luceDi("s01"),
    cielo: 3,
    mondoDa: 20,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [3250, 760, 0.95], a: [2700, 880, 0.625], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.45, luccichii: 0.8 }),
    attori: (i: Istante): Attore[] => [...gracchi(i, 1700, 420, 3, 520, 0.5), muto(i, 4480, 1268, { seme: 1, yaw: -1, testaYaw: -0.9 }), muto(i, 4640, 1262, { seme: 2, yaw: -1.1 })],
    cose: (): Cosa[] => [],
  },
  {},
));
