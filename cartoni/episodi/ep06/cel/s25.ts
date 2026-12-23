// s25 · Coda (p.14): i tre di spalle contro il mare, un passo più indietro.
import { POSTI } from "../../../cel/luoghi/orlo_ciglio";
import { recita } from "../../../cel/recitazione";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { fagotto, luceDi } from "./comune";
import { CAMERA, spalle } from "./s23";

export const regia: Regia = recita(
  {
    luogo: "orlo_ciglio",
    ...luceDi("s25"),
    cielo: 1,
    mondoDa: 526,
    peso: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: () => ({ ...CAMERA, x: 2450, y: 775, z: 0.7 }),
    meteo: () => ({ vento: 0.25, luccichii: 0.6 }),
    attori: (i: Istante): Attore[] => [...spalle(i, 1), fagotto(i, POSTI.mezzo + 90, POSTI.y + 34, { ritta: 1, yaw: 2.9, testaYaw: 2.9, ciuffo: 0.6, coda: 0.8 })],
  },
  {},
);
