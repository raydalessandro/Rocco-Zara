// s22 · Certe gioie (p.13, il respiro): Fagotto gira su sé stesso e conta sulle zampe; non gli torna. I due ai lati non dicono niente.
import { conta } from "../../../cel/cast/fagotto";
import { GRANDE } from "../../../cel/luoghi/orlo_mercato";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, detta, fagotto, gente, luceDi, rocco, zara } from "./comune";
import { R, Z } from "./s20";

const F = { x: GRANDE.x - 60, y: GRANDE.y - GRANDE.h! + 14 };
function attori(i: Istante): Attore[] {
  const { t } = i;
  const c0 = detta(i, "Non capiva").da - 0.6;
  const smette = alla(i, "smise di chiedere");
  const contando = rampa(t, c0, c0 + 0.5) * (1 - rampa(t, smette - 0.3, smette + 0.4));
  const gode = rampa(t, smette + 0.7, smette + 1.7);
  const guarda = detta(i, "Nessuno glielo");
  const g = rampa(t, guarda.da + 1.4, guarda.da + 2) * (1 - rampa(t, guarda.a + 0.6, guarda.a + 1.2));
  const gira = 0.55 * Math.sin((t - 4) * 0.9) * rampa(t, 4, 5) * (1 - rampa(t, c0 - 0.6, c0));
  const mani = conta(Math.max(0, t - c0)).mani;
  return [
    ...gente(i, [[GRANDE.x - 1500, 1, 3], [GRANDE.x + 1500, -1, 1]]),
    fagotto(i, F.x, F.y, {
      ritta: 1, yaw: 0.15 + gira, testaYaw: lerp(0.2 + gira * 1.5, 0, contando), testaPitch: lerp(lerp(-0.04, 0.24, contando), -0.2, gode), gy: 0.6 * contando, coda: lerp(0.4, 0.8, gode), ciuffo: 0.5, sorriso: 0.55 * gode, chiuso: gode, orecchie: [0.3 * gode, 0.3 * gode],
      ...(contando > 0.05 ? { mani, opera: contando } : {}),
    }, { appoggia: true }),
    // nel primo piano degli altri Rocco sta fuori dal quadro: un pezzo di muso senza occhi al bordo distrae
    rocco(i, R.x + (i.taglio.n === 1 ? 0 : 460), R.y, { testaYaw: -0.85, testaPitch: lerp(0.02, 0.2, g), gx: -0.4, gy: 0.3 * g, sorriso: 0.3 }),
    zara(i, Z.x, Z.y, { yaw: 0.6, testaYaw: lerp(0.7, 0.85, g), testaPitch: lerp(-0.24, -0.12, g), sorriso: 0.35 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s22"),
    cielo: 6,
    mondoDa: 460,
    peso: true,
    terreno: true,
    tagli: [{ fino: 4.1, fuoco: "figure", primoPiano: false }, { fino: 16.5, primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [F.x - 70, 830, 1.9], a: [F.x - 70, 830, 1.95] }, { da: [GRANDE.x - 60, 930, 0.84], a: [GRANDE.x - 60, 900, 1.02], morbida: true }, { da: [F.x - 70, 830, 1.9], a: [F.x - 70, 825, 2.3], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.3 }),
    attori,
  },
  { gesti: [{ chi: "fagotto", gesto: "dubbio", su: "Non capiva", dopo: 0.6 }, { chi: "rocco", gesto: "tenerezza", su: "certe gioie", dopo: 0 }, { chi: "zara", gesto: "tenerezza", su: "certe gioie", dopo: 0.4 }] },
));
