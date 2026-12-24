// s17 · Si ricorda (p.15): Zara cerca un appiglio sul bordo, svelta; la zampa di Rocco la ferma. Poi tre zampe, e basta.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { CERCHIO } from "../../../cel/luoghi/anguicorte_mercato";
import { EP10 } from "../copione";
import { alPasso, gira, rocco, tempi, va, zampa, zara, zolla } from "./comune";
import { POSATE, TERZA } from "./s16";

const T = tempi(EP10, "s17");
const FERMA = T.da(1) - 0.3;
const APPOGGIA = T.su(3, "E appoggiò");
function attori(i: Istante): Attore[] {
  if (i.taglio.n > 0) return [];
  const { t } = i;
  const m = va(t, -1, 9, 3300);
  return [
    zolla(i, 3750, 1290, { yaw: -0.95, testaYaw: -0.85, collo: -0.5, testaPitch: 0.26, chiuso: 0.45, gx: -0.3, gy: 0.6 }),
    rocco(i, 2540, 1360, { yaw: 0.95, testaYaw: 0.9, testaPitch: 0.26, gy: 0.5, chiuso: 0.12, sorriso: 0.1 }),
    // il muso a terra, annusa e gira
    zara(i, 1530 + m.d, CERCHIO.y + 150, { ...alPasso(m, 1.2), testaPitch: 0.34, gy: 0.6, gx: 0.3, pup: 0.55, orecchie: [-0.15, -0.15] }),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "anguicorte_mercato",
  mondoDa: 336,
  tagli: [{ fino: T.a(0) - 0.1, primoPiano: false }, { fino: T.da(3) - 0.1, luogo: "anguicorte_cerchio", primoPiano: false }, { fino: 99, sfuma: 0.8, luogo: "anguicorte_cerchio", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [2700, 1010, 0.8], a: [2950, 1030, 0.86], morbida: true },
    { da: [2520, 1330, 1.35], a: [2480, 1330, 1.42], morbida: true },
    { da: [1910, 1120, 1.5], a: [1910, 1110, 1.12], morbida: true },
  ]), i.mondo),
  meteo: (i) => ({ vento: 0, piena: i.taglio.n === 2 ? lerp(0.55, 1, rampa(i.t, APPOGGIA + 1, i.durata + 0.5)) : 0.1 }),
  attori,
  cose: (i) => {
    const { t } = i;
    if (i.taglio.n === 1) {
      // la sua va svelta di pietra in pietra; quella di lui le si posa davanti, e lei resta a mezz'aria
      const ferma = rampa(t, FERMA + 0.2, FERMA + 0.9);
      const va = Math.min(t, FERMA + 0.7);
      const balzo = Math.abs(Math.sin(va * 4.4)) * (1 - ferma);
      const giu = rampa(t, FERMA - 0.5, FERMA + 0.5);
      return [
        { tipo: "zampa", dati: { x: lerp(2960, 2640, rampa(t, T.a(0) - 0.2, FERMA + 0.7)), y: 1370 + 30 * Math.sin(va * 2.2) * (1 - ferma), angolo: -0.75, alza: Math.max(balzo, 0.22 * ferma), scala: 0.85 } },
        zampa({ chi: "rocco", x: lerp(2160, 2380, giu), y: lerp(1720, 1330, giu), angolo: 0.45, alza: 1 - giu, preme: 0.6 * rampa(t, FERMA + 0.5, FERMA + 1.2), scala: 0.95 }),
      ];
    }
    if (i.taglio.n !== 2) return [];
    const giu = rampa(t, APPOGGIA - 0.5, APPOGGIA + 1);
    return [...POSATE(), { tipo: "zampa", dati: { x: TERZA[0] + 10, y: TERZA[1] + lerp(330, 40, giu), angolo: 0, alza: 1 - giu, preme: rampa(t, APPOGGIA + 0.8, APPOGGIA + 1.5), scala: 0.85 } }];
  },
});
