// s03 · È più— (p.3): Zara bassa sotto tutto quel cielo; Rocco che guarda; e il posto dove la frase è andata.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { quadro, taglio } from "../../../cel/inquadrature";
import { testaDi } from "../../../cel/inquadrature/teste";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { EP09 } from "../copione";
import { gira, rocco, tempi, zara } from "./comune";

const T = tempi(EP09, "s03");
const Y = 1370;
const [XZ, XR] = [2050, 2700];
const M = { w: 6400, h: 1800, zMin: 0.61 };
const Q = [
  quadro("paura", [testaDi("zara", XZ, Y, { dy: 60 })], { misura: M, su: 0.76 }),
  quadro("nostalgia", [testaDi("rocco", XR, Y, { dx: 430 })], { verso: 1, misura: M, testa: 0.36 }),
];
function attori(i: Istante): Attore[] {
  if (i.taglio.n === 2) return [];
  const muta = rampa(i.t, T.a(2) - 0.1, T.a(2) + 0.5);
  const cerca = Math.sin(i.t * 1.6) * 0.5;
  return [
    ...(i.taglio.n === 0 ? [] : [rocco(i, XR, Y, { yaw: 1.05, testaYaw: 1, testaPitch: lerp(0.02, 0.1, muta), sorriso: lerp(0.2, -0.05, muta), pena: 0.3 + 0.2 * muta, gx: 0.45, gy: -0.1 })]),
    ...(i.taglio.n === 0 ? [zara(i, XZ, Y, { acquattata: 0.55, yaw: 0.75, testaYaw: 0.7 + cerca * 0.35, testaPitch: -0.06, orecchie: [0.35 + cerca * 0.35, 0.35 - cerca * 0.35], gx: cerca, gy: -0.3, pup: 0.75, sorriso: -0.2, coda: 0.15 })] : []),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "aperto_via",
  mondoDa: 70,
  tagli: [taglio(Q[0], T.a(0) + 0.15, { primoPiano: false }), taglio(Q[1], T.a(2) + 0.7, { primoPiano: false }), { fino: 99, sfuma: 0.9, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [...Q, { da: [3500, 800, 1.15], a: [4000, 790, 1.02], morbida: true }]), i.mondo),
  attori,
}, { gesti: [{ chi: "rocco", gesto: "malinconia", su: "È più", dopo: 0.9, dura: 2.5 }] });
