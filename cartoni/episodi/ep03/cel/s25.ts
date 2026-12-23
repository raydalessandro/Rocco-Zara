// s25 · Certi specchi (p.16): scendono una accanto all'altra, allo stesso passo, senza parlare.
import { sentiero } from "../../../cel/luoghi/rivalba_sentiero";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { alPasso, cervara, ombreDi, va, zara } from "./comune";

function attori(i: Istante): Attore[] {
  const { t } = i;
  const [, due] = i.battute;
  const u = t - i.taglio.da;
  const m = va(u, -2, 16, 1500);
  const x = [1500, 1750][i.taglio.n] + m.d;
  // un'occhiata sola, di Zara; poi avanti
  const g = i.taglio.n ? rampa(t, due.da + 0.8, due.da + 1.5) - rampa(t, due.da + 3.2, due.da + 4) : 0;
  const passo = alPasso(m, 1.12);
  return [
    cervara(i, x + 330, sentiero(x + 330) + 26, { ...passo, testaPitch: 0.02, ciuffi: [0.25, 0.1], sorriso: 0.12 }),
    zara(i, x, sentiero(x) + 74, { ...passo, involto: 0, testaYaw: lerp(1, 0.75, g), testaPitch: -0.04 * g, gx: 0.4 * g, gy: -0.15 * g, sorriso: lerp(0.1, 0.3, rampa(t, due.a - 2, due.a)) }),
  ];
}
export const regia: Regia = {
  luogo: "rivalba_sentiero",
  fondale: "albaFredda",
  cielo: 6,
  mondoDa: 816,
  tagli: [{ fino: 7.2, primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [2050, 890, 0.64], a: [2560, 900, 0.68] }, { da: [2170, 860, 1.06], a: [3000, 880, 1.16] }]), i.mondo),
  luce: () => LUCI.albaFredda,
  meteo: () => ({ vento: 0.12, nebbia: 0.35 }),
  attori,
  ombre: (i) => ombreDi(attori(i)),
};
