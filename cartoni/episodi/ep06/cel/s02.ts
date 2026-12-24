// s02 · Così forte che si vedeva (p.2): i due ai lati, che guardano in alto; la sacca al centro, da sola.
import { aScatti } from "../../../cel/cast/cecca/gesti";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, cecca, gente, luceDi, sacco, sorcio } from "./comune";

const M = 1960;
const Y = 1340;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const dopo = alla(i, "si vedeva");
  return [
    ...gente(i, [[1500, 1, 2], [2440, -1, 4]]),
    // uno guarda in su di qua, una di là: ogni tanto un'occhiata alla sacca
    cecca(i, M - 230, Y, { yaw: -0.25, bocca: 0, ...aScatti(t, [[0, { testaYaw: -0.7, testaPitch: -0.35 }], [2.2, { testaYaw: 0.8, testaPitch: 0.2 }], [2.7, { testaYaw: -0.6, testaPitch: -0.4 }], [5, { testaYaw: -0.95, testaPitch: -0.25 }], [dopo, { testaYaw: 0.9, testaPitch: 0.25, cresta: 1 }], [dopo + 0.9, { testaYaw: -0.7, testaPitch: -0.4 }]]) }),
    sorcio(i, M + 230, Y, { ritta: 1, yaw: 0.3, testaYaw: 0.75 + 0.12 * Math.sin(t * 1.4), testaPitch: -0.32, gx: 0.6, gy: -0.6, bocca: 0.1 + 0.08 * Math.sin(t * 5), mani: [[-12, -58, -34], [12, -58, -34]] }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s02"),
    cielo: 3,
    mondoDa: 40,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro({ x: M, y: 1130, z: 1.5 }, i.mondo),
    meteo: () => ({ vento: 0.25 }),
    attori,
    cose: (i): Cosa[] => {
      const u = (i.t - alla(i, "si vedeva") + 0.2) / 1.1;
      return [sacco(M, Y, { scala: 0.72, aperto: 0.3, dentro: "scaglia", lampo: u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0 }, "dietro")];
    },
  },
  { vita: { cecca: 0.2, sorcio: 0.3 } },
));
