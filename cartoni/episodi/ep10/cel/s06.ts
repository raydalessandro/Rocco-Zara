// s06 · Appoggia (p.6): la zampa sulla pietra, al centro, ferma. Si aspetta con lui: non succede niente, e non si taglia.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { EP10 } from "../copione";
import { POSTI, gira, rocco, tempi, zampa, zara, zolla } from "./comune";

const T = tempi(EP10, "s06");
/** La pietra, vista dall'alto: fuori dal cerchio, una come tutte. In s21 la stessa inquadratura. */
export const PIETRA = { x: 3150, y: 1500 } as const;
export const FERMA = { da: [PIETRA.x, PIETRA.y - 40, 1.5], a: [PIETRA.x, PIETRA.y - 40, 1.6] } as const;
const POSA = T.a(2) + 0.1;
function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 1) return [];
  const cade = rampa(t, T.a(0) - 0.4, T.a(0) + 1.2);
  const nome = rampa(t, T.da(6) - 0.2, T.da(6) + 1);
  const guarda = i.taglio.n === 0 ? 1 - cade : 1;
  return [
    zolla(i, POSTI.zolla, 1290, { yaw: -0.95, testaYaw: -0.88, collo: -0.35, testaPitch: 0.16 + 0.14 * (1 - guarda), chiuso: 0.14, gx: -0.35, gy: lerp(0.75, 0.25, guarda), sorriso: 0.15 * nome, felice: 0.2 * nome, orecchie: [0.1, 0.1] }),
    rocco(i, POSTI.rocco, POSTI.y, { yaw: 1.05, testaYaw: 0.9, testaPitch: 0, gx: 0.3, gy: -0.35, pup: 0.62, sorriso: 0.25 * nome - 0.05, pena: 0.35 - 0.2 * nome, orecchie: [0.05, 0.05] }),
    zara(i, 1100, 1430, { yaw: 1.05, testaYaw: 0.95, testaPitch: -0.2, gx: 0.3, gy: -0.3, pup: 0.65, sorriso: 0.2 * nome }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "anguicorte_mercato",
  mondoDa: 123,
  tagli: [{ fino: T.da(2) - 0.25, fuoco: "figure", primoPiano: false }, { fino: T.a(3) + 0.2, luogo: "anguicorte_cerchio", primoPiano: false }, { fino: T.a(5) + 0.25, fuoco: "figure", primoPiano: false }, { fino: 99 }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [2560, 540, 1.04], a: [2550, 570, 1.1], morbida: true },
    FERMA,
    { da: [2560, 560, 1.1], a: [2550, 570, 1.18], morbida: true },
    { da: [2350, 880, 0.7], a: [2320, 890, 0.64], morbida: true },
  ]), i.mondo),
  meteo: () => ({ vento: 0.06, nebbia: 0.15 }),
  attori,
  cose: (i) => {
    if (i.taglio.n !== 1) return [];
    // lei tocca il punto con la proboscide e si toglie; poi la zampa di lui, piano
    const tocca = rampa(i.t, T.da(2) - 0.2, T.da(2) + 0.6) - rampa(i.t, T.a(2) - 0.3, T.a(2) + 0.7);
    const giu = rampa(i.t, POSA, POSA + 1.4);
    return [
      zampa({ chi: "proboscide", x: PIETRA.x + lerp(1000, 30, tocca), y: PIETRA.y - lerp(680, 0, tocca), angolo: 4.1, alza: 1 - tocca }),
      zampa({ chi: "rocco", x: PIETRA.x + lerp(-420, 0, giu), y: PIETRA.y + lerp(620, 0, giu), angolo: -0.32, alza: 1 - giu, preme: rampa(i.t, POSA + 1.2, POSA + 2) }),
    ];
  },
}), { quanto: 0.6, senza: ["fumo"] });
