// s05 · Si affitta (p.4): il silenzio a noleggio; poi la corda, in mezzo a cento altre corde.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { quadro, taglio } from "../../../cel/inquadrature";
import { testaDi } from "../../../cel/inquadrature/teste";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { EP09 } from "../copione";
import { bestia, gira, rocco, tempi, zara } from "./comune";
import { POSTI, carovana, mastica } from "./s04";

const T = tempi(EP09, "s05");
const { y } = POSTI;
const XM = POSTI.mercante - 330;
const M = { w: 6400, h: 1800, zMin: 0.61 };
/** Le corde, sul terzo carico. */
const CORDE = { x: 4300, y: 1180 };
const Q = [
  quadro("diffidenza", [testaDi("rocco", POSTI.rocco, y, { dx: 430 })], { misura: M, davanti: 0.62 }),
  quadro("paura", [testaDi("zara", POSTI.zara, y, { dx: 60 })], { misura: M, testa: 0.34, su: 0.5 }),
];
const SCADE = T.su(1, "e all'alba") - 0.1;
function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 3) return [];
  const capo = rampa(t, SCADE, SCADE + 0.7);
  return [
    ...carovana(i),
    bestia(i, "mercante", XM, y - 40, { yaw: -1, testaYaw: -0.9, testaPitch: lerp(0.02, 0.1, capo), testaRoll: -0.08 * capo, carico: 1, mastica: mastica(i), sorriso: 0.3, gx: -0.4, gy: 0.2 }, { voce: "mercante" }),
    rocco(i, POSTI.rocco, y, { yaw: 1.2, testaYaw: 1.02, testaPitch: 0.04, gx: 0.45, pena: 0.3, sorriso: -0.1 }),
    zara(i, POSTI.zara, y + 20, { inPiedi: 1, ampiezza: 0, yaw: 1.2, testaYaw: lerp(0.9, 0.55, capo), testaPitch: -0.1, gx: 0.3, gy: -0.25, pup: 0.6, sorriso: -0.25, orecchie: [0.3 + 0.3 * capo, 0.3 + 0.3 * capo], involto: i.taglio.n > 3 ? 0 : 1 }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "aperto_crocevia",
  mondoDa: 130,
  tagli: [taglio(Q[0], T.a(0) + 0.15, { primoPiano: false }), { fino: SCADE + 1.1, fuoco: "figure", primoPiano: false }, taglio(Q[1], T.a(1) + 0.15, { primoPiano: false }), { fino: T.a(2) + 0.3, primoPiano: false, sfuma: 0.8 }, taglio(Q[1], 99, { primoPiano: false })],
  camera: (i) => respiro(perTaglio(i, [Q[0], { da: [2680, 720, 1], a: [2680, 715, 1.1], morbida: true }, Q[1], { da: [CORDE.x + 130, CORDE.y, 1.3], a: [CORDE.x, CORDE.y - 10, 1.8], morbida: true }, { ...Q[1], da: [2330, 960, 1.15], a: [2330, 955, 1.2] }]), i.mondo),
  attori,
  cose: (i) => (i.taglio.n === 3 ? [{ tipo: "rotolo", piano: "dietro", dati: { x: CORDE.x, y: 1290, scala: 1.1, arrotola: rampa(i.t, T.da(2) - 0.2, T.su(2, "in mezzo") + 0.3), perso: rampa(i.t, T.su(2, "in mezzo") + 0.2, T.a(2) - 0.6) } }] : []),
}), { quanto: 0.2 });
