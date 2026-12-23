// s02 · Il coro di ogni sera (p.2): le rane da vicino; intanto, attorno a una canna, l'acqua sale di un dito.
import { type PosaRana, coro } from "../../../cel/cast/rana";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { type Attore, scena } from "./comune";

const { durata, b } = scena("s02");
const STACCO = lerp(b[0].da, b[0].a, 0.62);
/** Di quanto è salita: un dito. Dentro il quadro, l'unica cosa che non torna giù. */
const sale = (t: number) => 26 * rampa(t, 2, durata);
const RANE = [[1735, 1262, 1, 0.55], [1880, 1300, 2, 0.1], [2035, 1268, 3, -0.6], [1600, 1322, 4, 0.8], [2140, 1330, 5, -0.9]] as const;

export const regia: Regia = {
  luogo: "rive_basse",
  fondale: "tramonto",
  cielo: 2,
  tagli: [{ fino: STACCO, fuoco: "terra", primoPiano: false }, { fino: 99, fuoco: "terra", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [1870, 1215, 2.1], a: [1880, 1222, 2.35], morbida: true }, { da: [1690, 1235, 3.5], a: [1690, 1230, 3.7], morbida: true }]), i.mondo),
  luce: () => LUCI.tramonto,
  meteo: () => ({ vento: 0.12, luccichii: 0.4 }),
  attori: (i): Attore[] =>
    RANE.map(([x, y, seme, yaw]) => {
      const posa: PosaRana = { seme, yaw, testaYaw: yaw, acqua: 1, chiuso: batti(i.t, [1.4 + seme * 0.8, 6 + seme * 0.5]), ...coro(i.mondo, seme, i.taglio.n ? 0.8 : 1) };
      return { chi: "rana", x, y: y - sale(i.t) * 0.5, posa };
    }),
  cose: (i) => [
    { tipo: "canne", piano: "dietro", dati: { da: 1500, a: 2260, y: 1232, quante: 34, seme: 41, alte: 520 } },
    { tipo: "canna_nell_acqua", dati: { x: 1660, y: 1345 - sale(i.t), alta: 420, segno: 1345 } },
  ],
};
