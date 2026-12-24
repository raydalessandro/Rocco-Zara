// s33 · Coda (p.19): i due nodi sulla pietra, il nuovo e il vecchio. I titoli, poi il nero.
import { camTra } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { gira, scena } from "./comune";

const { durata } = scena("s33");
const C = { x: 1500, y: 860 };

export const regia = popola(gira("s33", {
  luogo: "coppelle",
  tagli: [{ fino: 99, fuoco: "figure", primoPiano: false }],
  // i nodi stanno in basso: sopra, la pietra libera per i titoli
  camera: (i) => camTra([C.x + 260, C.y - 70, 1.0], [C.x + 260, C.y - 90, 0.94], i.t / durata, true),
  velo: (i) => ({ colore: "#07060a", forza: Math.max(0.5 * rampa(i.t, 0, 1.2), rampa(i.t, durata - 1.7, durata - 0.3)) }),
  attori: () => [],
  cose: () => [
    { tipo: "pietra", piano: "dietro", dati: { ...C, liscia: true, bagnata: 0.2 } },
    { tipo: "primo_nodo", dati: { x: C.x, y: C.y + 170, stretta: 1 } },
    { tipo: "nodino", dati: { x: C.x + 520, y: C.y + 385, scala: 1.1 } },
  ],
}), { quanto: 0.4 });
