// s06 · Un anello, un inverno (p.6): la fila sottile da un angolo all'altro, la montagna sopra. Poi il dito sugli anelli,
// uno per uno.
import { TAPPE, luogo as salita } from "../../../cel/luoghi/salita_pietre";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, sta, tra } from "./comune";
import { fila } from "./fila";

function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) return fila(i, 1980 + 85 * i.t, 85, { scala: 0.62 });
  const x = TAPPE.sole.x - 500;
  // gli anelli li fa vedere abbassando le corna; a contarli sono gli occhi, che salgono piano
  const conta = da(i, "e le corna", 0, 3.6);
  const su = liscio(da(i, "Era uno stambecco", 0.4, 1));
  const guarda = liscio(da(i, "un inverno", 0.5, 1));
  return [sta(i, "montanaro", 1, x, salita.terra?.(x) ?? 1230, { yaw: 0.7, testaYaw: tra(0.75, 0.6, su), testaPitch: tra(0.02, 0.5, su) - 0.62 * guarda, collo: -0.25 * su * (1 - guarda), gx: 0.3, gy: tra(tra(0.1, -0.7, su * conta), -0.5, guarda), sorriso: 0.08 }, { bocca: "" })];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s06"),
    luogo: "salita_pietre",
    mondoDa: 160,
    tagli: [{ fino: 6.24, primoPiano: false }, { fino: 99, primoPiano: true, sfuma: 0.8 }],
    camera: (i) => respiro(perTaglio(i, [{ da: [1700, 876, 0.62], a: [1960, 876, 0.62] }, { da: [TAPPE.sole.x - 430, 930, 1.05], a: [TAPPE.sole.x - 420, 860, 1.4], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.3 }),
    attori,
  },
  { vita: 0.8 },
));
