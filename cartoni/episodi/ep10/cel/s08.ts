// s08 · Mezza spirale (p.8): la proboscide scosta la polvere da un muro basso. Mezza, tagliata netta. I due musi dietro, vicini.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { MEZZA } from "../../../cel/luoghi/anguicorte_mercato";
import { FALCATA_ZOLLA, puntoA } from "../../../cel/cast/zolla";
import { EP10 } from "../copione";
import { alPasso, gira, rocco, tempi, va, zara, zampa, zoccoli, zolla } from "./comune";
import { cammina } from "../../../cel/cast/rocco/moto";
import { popola } from "../../../cel/vita";

const T = tempi(EP10, "s08");
const LEI = { x: 4040, y: 1330 };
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
  const pt = puntoA(MEZZA.x - 260 + 60 * passa - LEI.x, MEZZA.y + 40 - 40 * passa - LEI.y, 0.95);
  const guarda = rampa(t, SCOSTA, SCOSTA + 1);
  return [
    rocco(i, 2960 + (r.dx - F.dx) / F.scala, 1470 + (r.dy - F.dy) / F.scala, { ...r.posa, testaYaw: 1.05, testaPitch: 0.06 + (r.posa.testaPitch ?? 0), gx: 0.4, pup: 0.55 + 0.1 * guarda, pena: 0.3 }, { scala: r.scala / F.scala }),
    ...(i.taglio.n === 1 ? [] : [zolla(i, LEI.x - 900 + m.d, LEI.y, { ...(m.vivo > 0 ? zoccoli(m, 0.95, FALCATA_ZOLLA) : { yaw: 0.95 }), testaYaw: 0.95, collo: -0.35, testaPitch: 0.16, gx: 0.3, gy: 0.35, chiuso: 0.12, ...(mostra > 0 ? { proboscide: pt, proboscideSu: mostra, riccio: 0.4 } : {}) })]),
    zara(i, 2500 + z.d, 1560, { ...(z.vivo > 0 ? alPasso(z, 1.2) : { inPiedi: 1, ampiezza: 0, yaw: 1.15, testaYaw: 1 }), testaPitch: -0.05, gx: 0.35, pup: 0.6 + 0.12 * guarda }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "anguicorte_mercato",
  mondoDa: 173,
  tagli: [{ fino: ARRIVA + 0.5 }, { fino: T.su(1, "murata") + 0.4, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [3350, 900, 0.64], a: [3700, 890, 0.62], morbida: true },
    { da: [MEZZA.x - 40, MEZZA.y - 80, 1.9], a: [MEZZA.x, MEZZA.y - 60, 2.5], morbida: true },
    { da: [3900, 880, 0.64], a: [3900, 870, 0.62], morbida: true },
  ]), i.mondo),
  meteo: () => ({ vento: 0.05, nebbia: 0.1 }),
  attori,
  cose: (i) => {
    if (i.taglio.n !== 1) return [];
    // da vicino: la punta della proboscide passa sulla polvere, due volte, e si toglie
    const c = rampa(i.t, SCOSTA - 0.5, SCOSTA + 0.4) - rampa(i.t, SCOSTA + 2.2, SCOSTA + 3);
    const w = Math.sin((i.t - SCOSTA) * 2.6);
    return [zampa({ chi: "proboscide", x: MEZZA.x + lerp(-520, 10 + 80 * w, c), y: MEZZA.y + lerp(-420, 10 - 50 * w, c), angolo: 2.2, alza: 1 - c, scala: 0.7 })];
  },
}, { vita: { zolla: 0.3 } }), { quanto: 0.6, senza: ["fumo"] });
