// s08 · Ogni rumore torna (p.4): il mare per tre quarti del quadro. Gli stambecchi non si voltano. Rocco si volta due volte.
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, luceDi, rocco } from "./comune";

const R = { x: 3180, y: 1330 };
function attori(i: Istante): Attore[] {
  const { t } = i;
  const fermo = (x: number, y: number, seme: number, yaw: number): Attore => ({ chi: "stambecco", x, y, posa: { seme, yaw, testaYaw: yaw, resp: Math.sin(i.mondo * 1.5 + seme) } as Attore["posa"] });
  // di spalle al mercato, guarda il mare; il rumore: si volta. Torna: si volta ancora
  const a = alla(i, "si voltò") - 0.9;
  const volta = (q: number) => rampa(t, q, q + 0.35) * (1 - rampa(t, q + 1, q + 1.5));
  const k = volta(a) + volta(a + 1.9);
  return [
    fermo(1500, 1290, 1, 2.2),
    fermo(1830, 1300, 2, 1.9),
    rocco(i, R.x, R.y, { yaw: 2.4, testaYaw: lerp(2.45, 0.95, k), testaPitch: lerp(0, 0.06, k), orecchie: [lerp(0.1, -0.1, k), lerp(0.1, -0.1, k)], pup: lerp(0.52, 0.6, k), gx: 0.5 * k }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo",
    ...luceDi("s08"),
    cielo: 5,
    mondoDa: 160,
    peso: true,
    terreno: true,
    tagli: [{ fino: 5.9, primoPiano: false }, { fino: 10.2, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2300, 780, 0.7], a: [2350, 790, 0.72], morbida: true }, { da: [1760, 1000, 1.02], a: [1770, 1000, 1.06], morbida: true }, { da: [2960, 920, 0.84], a: [2980, 930, 0.88], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.4, luccichii: 1 }),
    attori,
  },
  { vita: { rocco: 0.4 } },
), { quanto: 0.5 });
