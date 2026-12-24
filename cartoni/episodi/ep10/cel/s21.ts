// s21 · Il tiepido rispose (p.19): la zampa al centro, come in s06. Stavolta si aspetta, e il fumo arriva. Ferma fino alla fine.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { FALCATA_MERCANTE } from "../../../cel/cast/mercante";
import { FALCATA_MULO } from "../../../cel/cast/mulo";
import { cammina } from "../../../cel/cast/rocco/moto";
import { ULTIMA } from "../../../cel/luoghi/anguicorte";
import { popola } from "../../../cel/vita";
import { EP10 } from "../copione";
import { alPasso, bestia, gira, rocco, sempre, tempi, zampa, zara, zoccoli } from "./comune";
import { FERMA, PIETRA } from "./s06";

const T = tempi(EP10, "s21");
const ARRIVA = T.su(0, "un'ultima") - 0.3;
const P = { da: -2, durata: ARRIVA + 2, passi: Math.round((ARRIVA + 2) * 1.9), yaw: 1.2 };
const F = cammina(99, P);
const POSA = T.a(0) - 0.6;
const RISPONDE = T.su(2, "piano piano");
function attori(i: Istante): Attore[] {
  if (i.taglio.n > 0) return [];
  const { t } = i;
  const m = cammina(t, P);
  const z = sempre(t, 150);
  const giu = rampa(t, ARRIVA - 0.4, ARRIVA + 0.8);
  return [
    bestia(i, "mulo", 2950 + 150 * t, 1330, { ...zoccoli(z, 1.2, FALCATA_MULO), seme: 1, basto: 1 }),
    bestia(i, "mercante", 2350 + 150 * t, 1340, { ...zoccoli(z, 1.2, FALCATA_MERCANTE), carico: 1 }),
    rocco(i, ULTIMA.x - 380 + (m.dx - F.dx) / F.scala, 1420 + (m.dy - F.dy) / F.scala, { ...m.posa, testaYaw: 1.05, testaPitch: 0.1 + (m.posa.testaPitch ?? 0) + 0.2 * giu, gx: 0.2, gy: 0.7 * giu, pena: 0.3, sorriso: 0.1 }, { scala: m.scala / F.scala }),
    zara(i, 1720 + 150 * t, 1450, { ...alPasso(z, 1.2), testaPitch: -0.06 }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "anguicorte",
  mondoDa: 405,
  tagli: [{ fino: POSA }, { fino: 99, sfuma: 1, luogo: "anguicorte_cerchio", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [1900, 880, 0.64], a: [1900, 920, 0.72], morbida: true }, FERMA]), i.mondo),
  meteo: () => ({ vento: 0.05, nebbia: 0.1 }),
  attori,
  cose: (i) => {
    if (i.taglio.n === 0) return [];
    const giu = rampa(i.t, POSA + 0.1, POSA + 1.4);
    const forza = rampa(i.t, RISPONDE, RISPONDE + 5);
    return [
      zampa({ chi: "rocco", x: PIETRA.x + lerp(-420, 0, giu), y: PIETRA.y + lerp(620, 0, giu), angolo: -0.32, alza: 1 - giu, preme: rampa(i.t, POSA + 1.3, POSA + 2.1) }),
      { tipo: "filo_fumo", dati: { x: PIETRA.x + 18, y: PIETRA.y + 10, alto: 420, largo: 46, forza } },
    ];
  },
}), { quanto: 0.6, senza: ["fumo"] });
