// s10 · Per compagnia (p.5): i banchi gli si chiudono attorno senza che nessuno lo guardi. Poi Rocco, e lo spazio davanti a lui è per
// Fagotto.
import { lerp, rampa } from "../../../cel/motore/numeri";
import { FALCATA_GIURATO } from "../../../cel/cast/giurato";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { aPasso, alla, fagotto, luceDi, muto, riccio, rocco, va } from "./comune";

const F = { x: 2180, y: 1390 };
const R = { x: 3110, y: 1410 };
function attori(i: Istante): Attore[] {
  const { t } = i;
  const a = va(t, 0.2, 3, 300);
  const b = va(t, 0.9, 3, 280);
  const su = Math.sin(Math.PI * rampa(t, 2.4, 4.4));
  const guarda = rampa(t, alla(i, "Rocco lo guardò"), alla(i, "Rocco lo guardò") + 0.8);
  const compagnia = rampa(t, alla(i, "Per compagnia") - 0.2, alla(i, "Per compagnia") + 0.8);
  return [
    muto(i, F.x - 640 + a.d, 1262, { ...aPasso(a, 1.9, FALCATA_GIURATO), testaYaw: 2.3, seme: 1 }),
    muto(i, F.x + 610 - b.d, 1268, { ...aPasso(b, -2, FALCATA_GIURATO), testaYaw: -2.4, seme: 2 }),
    riccio(i, F.x - 215, 1330, { seme: 4, yaw: -2.2, testaYaw: -2.4 }),
    // il ciuffo non sta giù
    fagotto(i, F.x, F.y, { ritta: 1, yaw: 0.35, testaYaw: lerp(0.2 + 0.5 * Math.sin(t * 0.8), 0.1, su), testaPitch: 0.1 + 0.15 * su, ciuffo: lerp(0.5, -0.1, su), coda: 0.15, mani: [[lerp(-14, -10, su), lerp(-70, -196, su), 36], [14, -68, 40]], triste: 0.45, sorriso: -0.15 }),
    rocco(i, R.x + (i.taglio.n === 0 ? 460 : 0), R.y, { testaYaw: -0.8, testaPitch: lerp(0.18, 0.28, guarda), gx: -0.5, gy: 0.5, sorriso: lerp(0, 0.4, compagnia), pena: 0.35 * (1 - compagnia), pup: 0.58 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s10"),
    cielo: 2,
    mondoDa: 200,
    peso: true,
    terreno: true,
    tagli: [{ fino: 5.5, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [F.x - 190, 1150, 1.6], a: [F.x - 190, 1140, 1.48], morbida: true }, { da: [2700, 940, 0.92], a: [2690, 950, 0.98], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.25 }),
    attori,
    cose: (): Cosa[] => [{ tipo: "slitta", piano: "davanti", dati: { x: 1470, y: 1350, scala: 0.8, carico: 1 } }],
  },
  { gesti: [{ chi: "rocco", gesto: "tenerezza", su: "Per compagnia", dopo: 0.2 }] },
));
