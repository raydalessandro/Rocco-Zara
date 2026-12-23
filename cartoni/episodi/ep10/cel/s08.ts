// s08 · Mezza spirale (p.8): la proboscide scosta la polvere da un muro basso. Mezza, tagliata netta. I due musi dietro, vicini.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { MEZZA } from "../../../cel/luoghi/anguicorte_mercato";
import { FALCATA_ZOLLA, puntoA } from "../../../cel/cast/zolla";
import { EP10 } from "../copione";
import { alPasso, gira, rocco, tempi, va, zara, zoccoli, zolla } from "./comune";
import { cammina } from "../../../cel/cast/rocco/moto";

const T = tempi(EP10, "s08");
const LEI = { x: 4330, y: 1350 };
const ARRIVA = T.a(0) - 0.2;
const P = { da: -2, durata: ARRIVA + 1.6, passi: 11, yaw: 1.1 };
const F = cammina(99, P);
const SCOSTA = T.su(1, "mezza spirale") - 1.4;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const m = va(t, -2, ARRIVA + 1.8, 900);
  const r = cammina(t, P);
  const z = va(t, -2, ARRIVA + 1.9, 760);
  const mostra = rampa(t, ARRIVA - 0.2, ARRIVA + 1.4);
  const passa = Math.sin((t - SCOSTA) * 2.6) * (rampa(t, SCOSTA, SCOSTA + 0.4) - rampa(t, SCOSTA + 2.2, SCOSTA + 2.8));
  const pt = puntoA(MEZZA.x - 130 + 60 * passa - LEI.x, MEZZA.y + 40 - 40 * passa - LEI.y, 0.95);
  const guarda = rampa(t, SCOSTA, SCOSTA + 1);
  return [
    zara(i, 2560 + z.d, 1440, { ...(z.vivo > 0 ? alPasso(z, 1.2) : { inPiedi: 1, ampiezza: 0, yaw: 1.15, testaYaw: 1 }), testaPitch: -0.05, gx: 0.35, pup: 0.6 + 0.12 * guarda }),
    rocco(i, 3420 + r.dx - F.dx, 1470 + r.dy - F.dy, { ...r.posa, testaYaw: 1.05, testaPitch: 0.06 + (r.posa.testaPitch ?? 0), gx: 0.4, pup: 0.55 + 0.1 * guarda, pena: 0.3 }, { scala: r.scala / F.scala }),
    zolla(i, LEI.x - 900 + m.d, LEI.y, { ...(m.vivo > 0 ? zoccoli(m, 0.95, FALCATA_ZOLLA) : { yaw: 0.95 }), testaYaw: 0.95, collo: -0.35, testaPitch: 0.16, gx: 0.3, gy: 0.35, chiuso: 0.12, ...(mostra > 0 ? { proboscide: pt, proboscideSu: mostra, riccio: 0.4 } : {}) }),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "anguicorte_mercato",
  mondoDa: 173,
  tagli: [{ fino: ARRIVA + 0.5 }, { fino: T.su(1, "murata") + 0.4, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [3500, 900, 0.66], a: [3950, 890, 0.66], morbida: true },
    { da: [MEZZA.x - 60, 1000, 1.5], a: [MEZZA.x - 20, 1030, 1.75], morbida: true },
    { da: [4250, 880, 0.72], a: [4270, 870, 0.68], morbida: true },
  ]), i.mondo),
  meteo: () => ({ vento: 0.05, nebbia: 0.1 }),
  attori,
  cose: (i) => (i.t > SCOSTA ? [{ tipo: "sbuffo", dati: { x: MEZZA.x - 60, y: MEZZA.y + 130, u: i.t - SCOSTA, grande: 0.4, verso: -1 } }] : []),
}, { vita: { zolla: 0.3 } });
