// s19 · Un punto nel cielo (p.11): un quadro d'erba vuota. Sòrcio ci cade dentro. In alto un puntino insegue un riflesso.
import { volo } from "../../../cel/cast/cecca/gesti";
import { clamp } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, cecca, luceDi, sorcio } from "./comune";

const X = 1960;
const Y = 1330;
const T = 0.75;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const cade = alla(i, "fuori dal mercato") + 0.1;
  const u = clamp((t - cade) / T);
  const d = t - cade - T;
  const rimbalzo = d > 0 ? 26 * Math.abs(Math.sin(d * 9)) * Math.exp(-d * 6) : 0;
  const v = volo(t);
  const lui = t < cade ? [] : [sorcio(i, X + 760 * (1 - u), Y - 620 * (1 - u) * (1 + 1.1 * u) - rimbalzo, { ritta: 0.8, yaw: -0.3, testaYaw: -0.25 + 0.5 * clamp(d - 1.4), testaPitch: -0.3 * clamp(d - 1.4), testaRoll: u < 1 ? 0.5 * (1 - u) : 0, sorpresa: u < 1 ? 1 : 0.6 * Math.exp(-d * 2), mani: u < 1 ? [[-54, -110, 10], [54, -110, 10]] : [[-34, -40, 24], [34, -40, 24]] }, { appoggia: u >= 1 })];
  // un puntino: va, torna, scende, risale
  const q = t * 0.8;
  return [cecca(i, X - 420 + 260 * Math.sin(q), 640 + 90 * Math.sin(q * 2.3), { yaw: 1.2 * Math.cos(q), testaYaw: 1.2 * Math.cos(q), ...v.posa }, { scala: 0.24, appoggia: false }), ...lui];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo",
    ...luceDi("s19"),
    cielo: 4,
    mondoDa: 400,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro({ x: X - 60, y: 980, z: 1.12 }, i.mondo),
    meteo: () => ({ vento: 0.4, luccichii: 0.8 }),
    attori,
  },
  { vita: { sorcio: 0.4 } },
));
