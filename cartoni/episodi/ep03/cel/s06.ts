// s06 · In fila (p.5): Cervara davanti, che non guarda dove mette le zampe; Zara dietro, che le conta. Un'asse canta, una
// zampa scivola. Poi smette di contare.
import { PIANO } from "../../../cel/luoghi/rivalba";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { alPasso, cervara, ombreDi, quando, va, zara } from "./comune";

const YAW = -1.15;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const [, guarda, conta, smise] = i.battute;
  const u = t - i.taglio.da;
  if (i.taglio.n < 2) {
    const m = va(u, -2, 14, i.taglio.n ? -900 : -1250);
    const x = i.taglio.n ? 5640 : 5820;
    // si volta a guardarla, e continua a camminare
    const v = i.taglio.n ? rampa(t, guarda.da + 0.9, guarda.da + 1.7) - rampa(t, quando(guarda, "una che va") + 0.6, guarda.a + 0.4) : 0;
    const giu = 0.5 + 0.5 * Math.sin(u * 1.2);
    return [
      zara(i, x + 440 + m.d, PIANO, { ...alPasso(m, YAW), testaYaw: lerp(-1, -0.85, v), testaPitch: 0.2 * giu * (1 - v), gy: 0.5 * giu * (1 - v), sorriso: 0 }),
      cervara(i, x + m.d, PIANO, { ...alPasso(m, YAW), testaYaw: lerp(-1.1, 0.55, v), testaPitch: -0.08, sorriso: 0.12 }),
    ];
  }
  if (i.taglio.n === 2) {
    // mette le zampe dove le ha messe l'altra; l'asse canta, la zampa scivola, si rimette dritta
    const s = conta.da + 1.9;
    const m = va(t, i.taglio.da - 1, 6.2, -420);
    const scivola = rampa(t, s, s + 0.14) - rampa(t, s + 0.45, s + 1);
    return [zara(i, 5560 + m.d, PIANO + 5 * scivola, { ...alPasso(m, YAW), testaYaw: lerp(-1, -0.7, scivola), testaRoll: -0.14 * scivola, testaPitch: 0.24 - 0.1 * scivola, gy: 0.6, acquattata: 0.5 * scivola, sorpresa: 0.6 * scivola, orecchie: [0.15 + 0.5 * scivola, 0.15 + 0.5 * scivola] })];
  }
  const via = rampa(t, smise.da - 0.2, smise.da + 0.9);
  return [zara(i, 5200, PIANO, { yaw: -0.6, testaYaw: lerp(-0.75, -0.2, via), testaPitch: lerp(-0.02, 0.12, via), gx: lerp(-0.5, 0.1, via), gy: lerp(-0.1, 0.55, via), orecchie: [0.4 * via, 0.4 * via], sorriso: -0.15 * via })];
}
export const regia: Regia = {
  luogo: "rivalba",
  cielo: 1,
  mondoDa: 150,
  tagli: [{ fino: 6.7, primoPiano: false }, { fino: 14.4, fuoco: "figure", primoPiano: false }, { fino: 20.7, primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [5270, 900, 0.86], a: [5000, 900, 0.92] },
        { da: [5380, 860, 1.12], a: [5080, 850, 1.2] },
        { da: [5380, 1010, 1.35], a: [5150, 1000, 1.45] },
        { da: [5190, PIANO - 370, 1.6], a: [5190, PIANO - 380, 1.8], morbida: true },
      ]),
      i.mondo,
    ),
  luce: () => LUCI.giorno,
  meteo: () => ({ vento: 0.25, nebbia: 0.12, luccichii: 0.5 }),
  attori,
  ombre: (i) => ombreDi(attori(i)),
};
