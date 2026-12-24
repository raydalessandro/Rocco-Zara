// s07 · Quello è partito (p.5): il fuoco e gli altri da una parte, Rocco dall'altra. Si resta su di lui.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { quadro, taglio } from "../../../cel/inquadrature";
import { testaDi } from "../../../cel/inquadrature/teste";
import { rampa } from "../../../cel/motore/numeri";
import { POSE } from "../../../cel/cast/rocco/moto";
import { popola } from "../../../cel/vita";
import { EP09 } from "../copione";
import { bestia, gira, rocco, tempi, zara } from "./comune";

const T = tempi(EP09, "s07");
/** Al campo Rocco sta sempre qui, dalla parte del buio; gli altri di là dal fuoco, coi carichi alle spalle. */
export const CAMPO = { rocco: 2200, zara: 1720, y: 1420, sodo: 4050 } as const;
export const M = { w: 6400, h: 1800, zMin: 0.61 };
const Q = [quadro("solitudine", [testaDi("rocco", CAMPO.rocco, CAMPO.y, { dx: 430, dy: 130 })], { misura: M, testa: 0.2, su: 0.6 }), quadro("solitudine", [testaDi("rocco", CAMPO.rocco, CAMPO.y, { dx: 430, dy: 130 })], { misura: M, testa: 0.36, su: 0.5, stringe: 1.05 })];
function attori(i: Istante): Attore[] {
  const { t } = i;
  const sente = rampa(t, T.a(0) + 0.3, T.a(0) + 1.4);
  return [
    bestia(i, "bue", 3480, 1270, { seme: 2, yaw: -0.5, testaYaw: -0.3, collo: -0.55 }, { scala: 0.9 }),
    bestia(i, "mercante", 4560, 1300, { yaw: -0.9, testaYaw: -0.7, collo: -0.35, carico: 0, mastica: 0.5 + 0.5 * Math.sin(t * 3.4) }, { scala: 0.94 }),
    bestia(i, "mulo", 4000, 1370, { seme: 3, yaw: -0.8, testaYaw: -0.15 - 0.4 * rampa(t, T.da(0) - 0.6, T.da(0)), testaPitch: 0.12, triste: 0.2 }, { voce: "conducente" }),
    zara(i, CAMPO.zara, CAMPO.y + 10, { yaw: 1.1, testaYaw: 1 - 0.2 * sente, testaPitch: -0.12 * sente, gy: -0.3 * sente, gx: 0.4, orecchie: [0.2 + 0.3 * sente, 0.2 + 0.3 * sente], sorriso: -0.15 }),
    rocco(i, CAMPO.rocco, CAMPO.y, { ...POSE.seduto, yaw: 1, testaYaw: 0.95, testaPitch: 0.1 + 0.1 * sente, gx: 0.35, gy: 0.15 + 0.3 * sente, sorriso: -0.05 - 0.15 * sente, pena: 0.2 + 0.45 * sente, orecchie: [0.1 + 0.35 * sente, 0.1 + 0.35 * sente] }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "aperto_campo",
  mondoDa: 190,
  tagli: [{ fino: T.a(0) + 0.35 }, taglio(Q[0], T.a(1) + 0.15), taglio(Q[1], 99, { primoPiano: false, sfuma: 0.8 })],
  camera: (i) => respiro(perTaglio(i, [{ da: [3820, 960, 0.74], a: [3700, 960, 0.78], morbida: true }, ...Q]), i.mondo),
  attori,
}, { vita: { rocco: 0.5 } }), { quanto: 0.4 });
