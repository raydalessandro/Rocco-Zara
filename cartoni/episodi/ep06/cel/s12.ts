// s12 · Sta' largo (p.7): Zara entra nell'ombra di Rocco e sparisce; riappare dall'altra parte, rasente il banco. La camera non la segue.
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alPasso, detta, gente, luceDi, rocco, va, zara } from "./comune";

const R = { x: 2620, y: 1430 };
const A = { x: 1760, y: 1400 };
function attori(i: Istante): Attore[] {
  const { t } = i;
  const via = detta(i, "largo").a + 0.5;
  const m = va(t, via, 5.6, 1640);
  const parte = rampa(t, via - 0.4, via + 0.2);
  const fermo = rampa(t, detta(i, "Rocco fece").da + 0.4, detta(i, "Rocco fece").da + 1.2);
  return [
    ...gente(i, [[1420, -1, 4]]),
    zara(i, A.x + m.d, lerp(A.y, 1330, rampa(t, via, via + 2)), { ...alPasso(m, 1.25, 1), testaYaw: lerp(0.75, 1.12, parte), testaPitch: lerp(-0.2, 0, parte), acquattata: 0.55 * parte }),
    // grande: si allarga appena, e poi non si muove più
    rocco(i, R.x, R.y, { testaYaw: lerp(-0.72, -0.95, fermo), testaPitch: lerp(0.3, 0.06, fermo), gy: lerp(0.5, -0.1, fermo), gx: lerp(-0.3, 0.4, fermo), sorriso: 0.1 + 0.15 * fermo, orecchie: [0.05, 0.05] }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s12"),
    cielo: 2,
    mondoDa: 240,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro({ x: 2620, y: 940, z: 0.9 }, i.mondo),
    meteo: () => ({ vento: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "sollievo", su: "grande", dopo: 0.2, forza: 0.6 }] },
));
