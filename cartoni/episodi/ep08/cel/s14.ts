// s14 · Nessun rumore (p.12): zampe e nodi in fila, tutte alla stessa grandezza. Ferma.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { ondeggia } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { FILM, sta } from "./comune";

/** Bocche che si muovono appena: ognuno dice il suo, senza voce. */
const sussurra = (i: Istante, n: number) => 0.14 * Math.max(0, Math.sin(i.t * 5.1 + n * 2.3) * Math.sin(i.t * 1.3 + n));
function attori(i: Istante): Attore[] {
  const lavora = (n: number, y: number) => {
    const a = i.t * 2.2 + n * 1.9;
    return { mani: [[-13 + 6 * Math.cos(a), y + 5 * Math.sin(a), 62], [12, y + 6, 58]], opera: 1, testaPitch: 0.3, gy: 0.7 };
  };
  const passo = 430;
  const x = (n: number) => 2570 + n * passo;
  const occhi = (n: number) => 0.18 * ondeggia(i.t * 0.4, n);
  return [
    sta(i, "capocava", 1, x(0), 1330, { yaw: 0.35, testaYaw: 0.35 + occhi(1), ...lavora(0, -104), bocca: sussurra(i, 0) }, { bocca: "" }),
    sta(i, "riccio", 4, x(1), 1342, { seme: 4, yaw: -0.3, testaYaw: -0.3 + occhi(2), ...lavora(1, -86), bocca: sussurra(i, 1) }, { bocca: "", scala: 1.3 }),
    sta(i, "capocava", 6, x(2), 1330, { seme: 6, yaw: 0.3, testaYaw: 0.3 + occhi(3), ...lavora(2, -104), bocca: sussurra(i, 2) }, { bocca: "" }),
    sta(i, "riccio", 7, x(3), 1342, { seme: 7, yaw: -0.35, testaYaw: -0.35 + occhi(4), ...lavora(3, -86), bocca: sussurra(i, 3) }, { bocca: "", scala: 1.3 }),
  ];
}
export const regia: Regia = recita(
  {
    ...FILM("s14"),
    luogo: "pietre_incise",
    mondoDa: 350,
    tagli: [{ fino: 99, primoPiano: false, fuoco: "figure" }],
    camera: (i) => respiro(camTra([3215, 1120, 1.05], [3215, 1120, 1.07], i.t / i.durata), i.mondo),
    meteo: () => ({ vento: 0.3 }),
    attori,
  },
  { vita: 0.7 },
);
