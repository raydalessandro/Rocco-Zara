// s16 · Con naturalezza (p.9): di spalle a noi, vengono verso di noi. Camminano all'indietro.
import { aScatti } from "../../../cel/cast/cecca/gesti";
import { FALCATA_SORCIO } from "../../../cel/cast/sorcio";
import { lerp } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, cecca, gente, luceDi, sorcio, va } from "./comune";

const X = 4360;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const m = va(t, alla(i, "cominciarono") - 0.2, 6.4, 1);
  const k = lerp(0.72, 1.3, m.d);
  const y = lerp(1312, 1470, m.d);
  const passi = (m.d * 520) / FALCATA_SORCIO;
  const guarda = alla(i, "naturalezza");
  return [
    ...gente(i, [[X - 700, 1, 1], [X - 420, 1, 2], [X + 420, -1, 4], [X + 700, -1, 3, "riccio"]], 1256),
    cecca(i, X - 150 * k, y, { yaw: 2.75, busto: 0.2, passo: -passi * Math.PI * 2, ...aScatti(t, [[0, { testaYaw: 2.6 }], [3.4, { testaYaw: 1.5 }], [4, { testaYaw: 2.8 }], [guarda, { testaYaw: 1.3, testaPitch: -0.1 }], [guarda + 0.8, { testaYaw: 2.8, testaPitch: -0.25 }]]) }, { scala: k }),
    sorcio(i, X + 150 * k, y + 8, { ritta: 1, yaw: -2.75, testaYaw: -2.6 + 0.5 * Math.sin(t * 0.9), passo: -passi * Math.PI * 2, ampiezza: m.vivo, testaPitch: -0.15 }, { scala: k }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s16"),
    cielo: 3,
    mondoDa: 330,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro({ x: X, y: 1130, z: 1.15 }, i.mondo),
    meteo: () => ({ vento: 0.3 }),
    attori,
  },
  { vita: { cecca: 0, sorcio: 0 } },
));
