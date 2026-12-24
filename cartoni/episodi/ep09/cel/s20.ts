// s20 · Due tagli (p.16): la carovana si ferma davanti al segno. Rocco si china, ed entra nel quadro dall'alto.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { TAGLI } from "../../../cel/luoghi/guado_piccolo";
import { FALCATA_MERCANTE } from "../../../cel/cast/mercante";
import { FALCATA_MULO } from "../../../cel/cast/mulo";
import { cammina } from "../../../cel/cast/rocco/moto";
import { popola } from "../../../cel/vita";
import { EP09 } from "../copione";
import { alPasso, bestia, gira, rocco, tempi, va, zara, zoccoli } from "./comune";

const T = tempi(EP09, "s20");
const Y = 1390;
const FERMA = T.su(0, "la carovana");
function attori(i: Istante): Attore[] {
  const { t } = i;
  const m = va(t, -2, FERMA + 2, 1000);
  const P = { da: -2, durata: FERMA + 2, passi: Math.round(FERMA * 2 + 4), yaw: 1.2 };
  const [r, f] = [cammina(t, P), cammina(99, P)];
  const legge = rampa(t, FERMA + 0.4, FERMA + 1.6);
  if (i.taglio.n === 3) {
    // il muso che scende sui tagli
    const giu = rampa(t, T.da(2) + 0.2, T.da(2) + 2.2);
    return [rocco(i, 1330, 1400, { yaw: 1.05, testaYaw: 0.95, abbassa: giu, collo: -40 + 60 * giu, testaPitch: lerp(0.1, 0.24, giu), gx: 0.35, gy: 0.75, pena: 0.4, sorriso: lerp(-0.05, 0.2, rampa(t, T.su(2, "Il guado"), T.a(2))), orecchie: [0.15, 0.15] })];
  }
  return [
    bestia(i, "mulo", -330 + m.d, 1310, { ...(m.vivo > 0 ? zoccoli(m, 1.15, FALCATA_MULO, 0.95) : { yaw: 1.15 }), seme: 1, basto: 1, collo: -0.2 }, { scala: 0.95 }),
    ...(i.taglio.n === 1 ? [] : [zara(i, 580 + m.d, 1470, { ...(m.vivo > 0 ? alPasso(m, 1.2) : { inPiedi: 1, yaw: 1.2, ampiezza: 0, testaYaw: 1 }), testaPitch: 0.1 * legge, gy: 0.4 * legge, gx: 0.4, orecchie: [0.05, 0.05], pup: 0.6 })]),
    rocco(i, 560 + (r.dx - f.dx) / f.scala, 1350 + (r.dy - f.dy) / f.scala, { ...r.posa, testaYaw: 1.05, testaPitch: 0.14 + (r.posa.testaPitch ?? 0) + 0.12 * legge, gx: 0.4, gy: 0.4 * legge, pena: 0.3 }, { scala: r.scala / f.scala }),
    bestia(i, "mercante", 260 + m.d, Y + 10, { ...(m.vivo > 0 ? zoccoli(m, 1.1, FALCATA_MERCANTE) : { yaw: 1.1 }), testaYaw: 1, testaPitch: lerp(0, 0.34, legge), collo: -0.45 * legge, gy: 0.5 * legge, carico: 1, mastica: (1 - legge) * (0.5 + 0.5 * Math.sin(t * 4)) }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "guado_piccolo",
  mondoDa: 540,
  tagli: [{ fino: T.su(0, "due tagli") - 0.3 }, { fino: T.a(1) - 1.3, sfuma: 0.8, primoPiano: false }, { fino: T.a(1) + 0.2, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [1560, 900, 0.62], a: [1640, 910, 0.64], morbida: true },
    { da: [TAGLI.x + 60, 1370, 1.55], a: [TAGLI.x + 40, 1390, 2], morbida: true },
    { da: [1330, 980, 0.92], a: [1370, 990, 0.95], morbida: true },
    { da: [TAGLI.x - 60, 1240, 1.15], a: [TAGLI.x - 40, 1230, 1.22], morbida: true },
  ]), i.mondo),
  meteo: () => ({ vento: 0.15, luccichii: 0.3 }),
  attori,
}), { quanto: 0.6 });
