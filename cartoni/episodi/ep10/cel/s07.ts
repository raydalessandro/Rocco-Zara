// s07 · Le soglie (p.7): soglia dopo soglia, dal basso, sempre dallo stesso punto di vista. In cima il vuoto più grande.
import type { Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { PALAZZO, SOGLIE } from "../../../cel/luoghi/anguicorte_vie";
import { EP10 } from "../copione";
import { gira, tempi } from "./comune";

const T = tempi(EP10, "s07");
/** Le quattro soglie, e la stessa inquadratura per tutte: la ripete s13. */
export const QUALI = [0, 2, 4, 6].map((n) => SOGLIE[n]);
export const soglia = (n: number, z = 0.98) => ({ da: [QUALI[n].x + 60, QUALI[n].y - 330, z], a: [QUALI[n].x + 60, QUALI[n].y - 380, z] }) as const;
const PASSO = (T.a(0) + 0.6) / 4;
const CIMA = T.su(1, "una lastra") - 0.4;
export const regia: Regia = gira(T, {
  luogo: "anguicorte_vie",
  mondoDa: 152,
  tagli: [
    { fino: PASSO, primoPiano: false }, { fino: PASSO * 2, sfuma: 0.7, primoPiano: false }, { fino: PASSO * 3, sfuma: 0.7, primoPiano: false }, { fino: PASSO * 4, sfuma: 0.7, primoPiano: false },
    { fino: CIMA, sfuma: 1 }, { fino: 99, sfuma: 1.2, primoPiano: false },
  ],
  camera: (i) => respiro(perTaglio(i, [
    soglia(0), soglia(1), soglia(2), soglia(3),
    { da: [6900, PALAZZO.y - 300, 0.9], a: [7180, PALAZZO.y - 560, 0.62], morbida: true },
    { da: [PALAZZO.x, PALAZZO.y - 120, 1.05], a: [PALAZZO.x, PALAZZO.y - 160, 0.86], morbida: true },
  ]), i.mondo),
  meteo: (i) => ({ vento: 0.1 + 0.1 * rampa(i.t, 0, 1), nebbia: 0.2 }),
  attori: () => [],
});
