// s21 · Il nodo restò (p.12): la Leonessa di lato, la festa sfocata dietro. Poi le zampe e il nodo; e Zara, che ha visto.
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, detta, leonessa, luceDi, quadro, testa, zara } from "./comune";
import { festa } from "./s20";

const L = { x: 3960, y: 1420 };
const Z = { x: 2060, y: 1420 };
function attori(i: Istante): Attore[] {
  const { t } = i;
  const annoda = alla(i, "si annodò");
  const k = rampa(t, annoda - 0.6, annoda + 0.3) * (1 - rampa(t, annoda + 3.6, annoda + 4.4));
  const [a, b, c] = [alla(i, "i forestieri"), alla(i, "la sacca"), alla(i, "lo scoiattolo")];
  const sguardo = t < b ? lerp(-0.6, -0.8, rampa(t, a - 0.3, a + 0.2)) : t < c ? lerp(-0.8, -0.55, rampa(t, b - 0.1, b + 0.3)) : lerp(-0.55, -0.72, rampa(t, c - 0.1, c + 0.3));
  const visto = rampa(t, detta(i, "Non disse").da - 0.3, detta(i, "Non disse").da + 0.4);
  return [
    ...festa(i, 0, 5),
    zara(i, Z.x, Z.y, { yaw: 0.5, testaYaw: lerp(0.35, 0.95, visto), testaPitch: -0.12, pup: 0.55, sorriso: 0 }),
    leonessa(i, L.x, L.y, { yaw: -0.6, testaYaw: lerp(sguardo, -0.35, k), testaPitch: lerp(0.02, 0.3, k), gy: 0.6 * k, cordone: 1, zampaA: [40, -190 + 10 * Math.sin(t * 5), 120], zampaSu: k }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s21"),
    cielo: 6,
    mondoDa: 440,
    peso: true,
    terreno: true,
    tagli: [{ fino: 5, fuoco: "figure", primoPiano: false }, { fino: 10.9, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [L.x - 260, 1010, 1.05], a: [L.x - 260, 1010, 1.1], morbida: true }, { da: [L.x - 20, 1120, 1.7], a: [L.x - 20, 1130, 1.85], morbida: true }, quadro("diffidenza", [testa("zara", Z.x, Z.y)], { verso: 1 })]), i.mondo),
    meteo: () => ({ vento: 0.25 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "dubbio", su: "Non disse", dopo: 0.4, forza: 0.7 }] },
));
