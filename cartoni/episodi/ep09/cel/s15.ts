// s15 · Passò oltre (p.11): il bufalo abbassa la testa e va. Rocco resta a metà del saluto, davanti al posto vuoto.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { FALCATA_BUFALO } from "../../../cel/cast/bufalo";
import { china } from "../../../cel/cast/rocco/moto";
import { popola } from "../../../cel/vita";
import { EP09 } from "../copione";
import { gira, rocco, siVolta, tempi, va, zara, zoccoli } from "./comune";
import { colonna } from "./s10";
import { RIVA, sodo } from "./s14";

const T = tempi(EP09, "s15");
const VIA = T.su(0, "Non per") - 0.4;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const giu = rampa(t, T.su(0, "abbassò") - 0.2, T.su(0, "testa") + 0.3);
  const gira = rampa(t, VIA - 0.5, VIA + 0.7);
  const m = va(t, VIA + 0.7, 5.6, 1150);
  const saluta = china(t, { da: T.su(0, "Non per") + 0.5, durata: 1.6, fino: 0.55 });
  const capito = rampa(t, T.su(0, "passare"), T.su(0, "passare") + 1.4);
  return [
    ...(i.taglio.n === 2 ? colonna(i, 4300, 6, { ogni: 600, dy: -110, scala: 0.62, v: 80 }) : []),
    ...(i.taglio.n === 2 ? [] : [sodo(i, RIVA.sodo - 60 + m.d, RIVA.y - 20, { ...(m.d > 0 ? zoccoli(m, 1.15, FALCATA_BUFALO) : siVolta(t, VIA - 0.5, VIA + 0.7)), yaw: lerp(-0.9, 1.15, gira), testaYaw: lerp(-0.82, 1.2, gira), collo: lerp(0.35, -0.75, giu), testaPitch: 0.3 * giu, gx: lerp(-0.3, 0.3, giu), gy: 0.5 * giu })]),
    ...(i.taglio.n === 0 ? [] : [rocco(i, RIVA.rocco, RIVA.y, { yaw: 0.95, testaYaw: 0.85, testaPitch: 0.1 + saluta.testaPitch, collo: saluta.collo, gx: 0.35, gy: lerp(0, -0.15, capito), pup: 0.55, sorriso: lerp(0.12, -0.2, capito), pena: 0.4 + 0.4 * capito, orecchie: [0.45 * capito, 0.45 * capito], resp: 0.3 })]),
    ...(i.taglio.n === 0 ? [] : [zara(i, RIVA.zara, RIVA.y + 20, { yaw: 1.05, testaYaw: 0.95, testaPitch: -0.14, gx: 0.25, gy: -0.25, orecchie: [0.25 * capito, 0.25 * capito], sorriso: -0.15 * capito })]),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "gran_guado",
  mondoDa: 350,
  cielo: 2,
  tagli: [{ fino: VIA - 0.1, fuoco: "figure", primoPiano: false }, { fino: T.a(0) + 0.4, primoPiano: false }, { fino: 99, sfuma: 1, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [6700, 740, 1.2], a: [6700, 770, 1.2], morbida: true },
    { da: [6050, 905, 0.64], a: [6050, 905, 0.64] },
    { da: [6150, 900, 0.68], a: [6150, 900, 0.68] },
  ]), i.mondo),
  attori,
}, { vita: { rocco: 0.25 } }), { quanto: 0.4 });
