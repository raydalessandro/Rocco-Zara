// s07 · Quella sbagliata (p.3): lei molla la sua e si tuffa dietro il lampo, fuori dal quadro; lui si siede fiero sulla refurtiva.
import { aScatti, stacco, volo } from "../../../cel/cast/cecca/gesti";
import { clamp, lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, cecca, detta, gente, luceDi, sacco, sorcio } from "./comune";

const Y = 1350;
const C = { x: 2030, y: Y };
const S = { x: 2330, y: Y + 6 };
const ALTA = 122;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const aspetta = detta(i, "Aspetta");
  const via = alla(i, "si buttò") - 0.2;
  const u = clamp((t - via) / 0.6);
  const v = Math.max(0, t - via - 0.45);
  const ali = volo(v);
  const lei = v > 2.4 ? [] : [cecca(i, C.x + 620 * v + 240 * v * v, C.y - 420 * Math.sin(Math.min(1.2, v * 1.6)) + ali.dy * clamp(v * 4), {
    yaw: lerp(0.4, 1.35, u), ...(v > 0 ? { ...ali.posa, testaYaw: 1.3 } : u > 0 ? { ...stacco(u), testaYaw: 1 } : aScatti(t, [[0, { testaYaw: 0.4 }], [aspetta.da - 0.25, { testaYaw: 1, cresta: 1, testaPitch: -0.05 }], [aspetta.a + 0.4, { testaYaw: 1.15, cresta: 1, busto: 0.3 }]])),
  }, { appoggia: v <= 0 })];
  // lui: guarda lei che va, guarda la sacca, ci sale, si siede, petto in fuori
  const sale = alla(i, "si sedette") - 0.5;
  const k = clamp((t - sale) / 0.65);
  const fiero = rampa(t, sale + 0.6, sale + 1.3);
  return [
    ...gente(i, i.taglio.n === 0 ? [[1640, 1, 4], [2840, -1, 2]] : []),
    ...lei,
    sorcio(i, S.x - 120 * (1 - k), lerp(S.y, S.y - ALTA, k) - 70 * Math.sin(Math.PI * k), {
      ritta: lerp(1, 0.86, fiero), yaw: lerp(0.5, 0, k), testaYaw: lerp(0.9 * rampa(t, via, via + 0.4), 0, k), testaPitch: lerp(0, -0.2, fiero), sorriso: 0.5 * fiero, china: -0.12 * fiero, mani: [[lerp(-14, -44, fiero), lerp(-74, -46, fiero), 26], [lerp(14, 44, fiero), lerp(-74, -46, fiero), 26]],
    }, { appoggia: true }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s07"),
    cielo: 2,
    mondoDa: 140,
    peso: true,
    terreno: true,
    tagli: [{ fino: 7.2, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2240, 1060, 1.25], a: [2240, 1060, 1.25] }, { da: [S.x, 1140, 1.75], a: [S.x, 1130, 2.05], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.2 }),
    attori,
    cose: (): Cosa[] => [sacco(C.x - 150, C.y + 4), sacco(S.x, S.y, {}, "dietro")],
  },
  { vita: { cecca: 0.2 }, gesti: [{ chi: "sorcio", gesto: "fierezza", su: "Quella sbagliata", dopo: 0 }] },
));
