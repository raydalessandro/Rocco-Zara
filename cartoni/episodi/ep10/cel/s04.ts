// s04 · La montagna grigia (p.4-5): un muro che è tutto il fondo. Respira; e allora ci si allontana, ed è lei.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { RAMI } from "../../../cel/luoghi/anguicorte_mercato";
import { popola } from "../../../cel/vita";
import { EP10 } from "../copione";
import { POSTI, gira, rocco, tempi, uccello, zara, zolla } from "./comune";

const T = tempi(EP10, "s04");
export const ASCOLTA = { yaw: -0.95, testaYaw: -0.8, testaPitch: 0.3, collo: -0.35, chiuso: 1, orecchie: [0.15, 0.15] as [number, number] };
function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 0) {
    // contano a bassa voce: la testa a scatti, una alla volta
    const conta = (k: number) => 0.35 * Math.sign(Math.sin(Math.floor(t * 1.6 + k * 0.7) * 2.4 + k));
    return RAMI.slice(0, 3).map(([x, y], k) => uccello(i, "cecca", x, y, { yaw: k % 2 ? -0.7 : 0.8, testaYaw: (k % 2 ? -0.7 : 0.8) + conta(k), testaPitch: 0.25, gy: 0.4, tesoro: k }, "gazza"));
  }
  const vede = rampa(t, T.da(1) - 0.6, T.da(1) + 0.6);
  return [
    zolla(i, POSTI.zolla, 1290, { ...ASCOLTA, resp: 2.2 * Math.sin(t * 1.25) }),
    ...(i.taglio.n === 2 ? [
      zara(i, 1230, 1420, { yaw: 1.05, testaYaw: 0.95, testaPitch: -0.2, gx: 0.3, gy: -0.3, pup: 0.7, orecchie: [0.1, 0.1] }),
      rocco(i, 1720, 1400, { yaw: 0.95, testaYaw: 0.85, testaPitch: lerp(0.1, -0.1, vede), gx: 0.35, gy: -0.2 * vede, pup: 0.6, sorriso: 0.1, orecchie: [0, 0] }),
    ] : []),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "anguicorte_mercato",
  mondoDa: 95,
  tagli: [{ fino: T.da(0) + 1.1, fuoco: "terra", primoPiano: false }, { fino: T.a(0) + 0.2, sfuma: 1.3, primoPiano: false }, { fino: 99, sfuma: 1, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [1420, 640, 1.15], a: [1480, 660, 1.05], morbida: true },
    { da: [3420, 760, 2.1], a: [2990, 760, 0.86], morbida: true },
    { da: [2350, 900, 0.68], a: [2400, 890, 0.64], morbida: true },
  ]), i.mondo),
  meteo: () => ({ vento: 0.06, nebbia: 0.15 }),
  attori,
}, { vita: { zolla: 0 } }), { senza: ["fumo"] });
