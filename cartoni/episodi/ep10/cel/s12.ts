// s12 · Piove all'insù (p.12): Rocco piega la testa, e il quadro gira con lui finché la nuvola si raddrizza.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { LATO } from "../../../cel/luoghi/anguicorte_soglia";
import { SOGLIE } from "../../../cel/luoghi/anguicorte_vie";
import { POSE } from "../../../cel/cast/rocco/moto";
import { popola } from "../../../cel/vita";
import { EP10 } from "../copione";
import { gira, rocco, tempi, zara, zolla } from "./comune";

const T = tempi(EP10, "s12");
/** La soglia minore dove si fermano. */
const QUI = SOGLIE[2];
const Y = QUI.y + 190;
const PIEGA = { da: T.su(0, "E a leggere") - 0.3, a: T.a(0) };
const GIRO = { da: T.da(1) + 1, a: T.a(2) + 0.5 };
const M = LATO / 2;
function attori(i: Istante): Attore[] {
  if (i.taglio.n === 1) return [];
  const { t } = i;
  const storta = lerp(0.1, 0.6, rampa(t, PIEGA.da, PIEGA.a));
  const drizza = rampa(t, T.a(3), T.a(3) + 0.8);
  return [
    ...(i.taglio.n === 2 ? [
      zolla(i, QUI.x + 1180, Y - 40, { yaw: -0.95, testaYaw: -0.85, collo: -0.35, testaPitch: 0.16, chiuso: 0.12, gx: -0.4, gy: 0.35, sorriso: 0.25, felice: 0.15 }),
    ] : []),
    zara(i, QUI.x - 1020, Y + 60, { yaw: 1.05, testaYaw: 0.95, testaRoll: -0.5 * storta * (1 - drizza), testaPitch: 0.04, gx: 0.3, pup: 0.62, orecchie: [0, 0] }),
    rocco(i, QUI.x - 520, Y, { ...POSE.testaStorta, yaw: 0.95, testaYaw: lerp(0.8, 0.95, drizza), testaRoll: -(1 - drizza) * (i.taglio.n === 0 ? storta : 0.6), testaPitch: lerp(0.24, -0.04, drizza), gx: 0.3, gy: lerp(0.55, -0.25, drizza), pup: 0.6, sorriso: 0.15 + 0.25 * drizza }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "anguicorte_vie",
  mondoDa: 255,
  tagli: [{ fino: T.a(0) + 0.15, primoPiano: false }, { fino: T.da(3) - 0.15, luogo: "anguicorte_soglia", primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) => i.taglio.n === 1 ? { x: M, y: M, z: lerp(1.02, 0.94, rampa(i.t, T.a(0), GIRO.a)) } : respiro(perTaglio(i, [
    { da: [QUI.x - 330, Y - 440, 0.8], a: [QUI.x - 280, Y - 440, 0.98], morbida: true },
    { da: [0, 0, 1], a: [0, 0, 1] },
    { da: [QUI.x + 260, Y - 520, 0.7], a: [QUI.x + 300, Y - 530, 0.76], morbida: true },
  ]), i.mondo),
  meteo: () => ({ vento: 0.08, nebbia: 0.15 }),
  attori,
  cose: (i) => (i.taglio.n === 1 ? [{ tipo: "capovolta", piano: "dietro", dati: { che: "nuvola", giro: rampa(i.t, GIRO.da, GIRO.a) } }] : []),
}), { senza: ["fumo"] });
