// s13 · Un'altra città (p.12): le stesse inquadrature di s07, una per una; e adesso i segni si vedono.
import type { Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { EP10 } from "../copione";
import { gira, tempi } from "./comune";
import { QUALI, soglia } from "./s07";

const T = tempi(EP10, "s13");
const PASSO = (T.a(0) + 0.2) / 4;
/** Si parte da dove si era passati oltre, e si scende al segno. */
const scende = (n: number) => ({ da: soglia(n).a, a: [QUALI[n].x, QUALI[n].y - 40, 2.05], morbida: true }) as const;
export const regia: Regia = gira(T, {
  luogo: "anguicorte_vie",
  mondoDa: 277,
  tagli: [{ fino: PASSO, primoPiano: false }, { fino: PASSO * 2, sfuma: 0.6, primoPiano: false }, { fino: PASSO * 3, sfuma: 0.6, primoPiano: false }, { fino: 99, sfuma: 0.6, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [0, 1, 2, 3].map(scende)), i.mondo),
  meteo: () => ({ vento: 0.1, nebbia: 0.1 }),
  attori: () => [],
});
