// s07 · A metà (p.7): il falco sul palo. La voce scende la fila, muso dopo muso. Zara tra i sacchi, il collo vuoto: nessuna corda.
import { fondaleFilm } from "../../../film/colori";
import { PALO, SACCHI, TERRA } from "../../../cel/luoghi/anguicorte_mercato_grande";
import { POSE } from "../../../cel/cast/rocco/moto";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { artiglio, bue, bufalo, corte, limone, mastino, mulo, rocco, vaETorna, zara } from "./comune";
import { tempi } from "./tempi";
import { POSTI } from "./s04";

const T = tempi("ep11", "s07");
const FILA = T.quando("Il dovuto") - 0.35;
const LEI = T.quando("Una tigre") - 0.1;
const GRANDE = T.quando("Un grande") - 0.25;
const SA = T.quando("La Serpe sapeva") - 0.4;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  if (n === 0) return [artiglio(i, PALO.x, PALO.cima, { yaw: -0.45, testaYaw: lerp(0.5, -0.5, rampa(t, 0.8, 1.2)), ali: 0.32 + 0.1 * vaETorna(t, 1.6, 2, 2.6, 3.4) })];
  if (n === 2 || n === 4) {
    // tutto gira attorno, lei no: solo gli occhi
    const occhi = rampa(t, SA + 1.4, SA + 1.6);
    return [
      zara(i, SACCHI.x, SACCHI.y - 10, { yaw: 0.35, testaYaw: 0.3, testaPitch: 0.06, gx: n === 4 ? lerp(0.5, -0.5, occhi) : 0.4, orecchie: [0.45, 0.45], sorriso: -0.2, pup: 0.38, coda: 0 }),
      ...(n === 2 ? [bue(i, 1900, 1450, { seme: 1, yaw: 1.05, testaYaw: 0.95, testaPitch: 0.12 }), mastino(i, 3560, 1290, { seme: 2, yaw: -1.2, testaYaw: -0.8 })] : []),
    ];
  }
  if (n === 3)
    return [
      bue(i, 2360, 1290, { seme: 2, yaw: -1.2, testaYaw: -1.2, testaPitch: 0.2 }),
      rocco(i, 3420, TERRA + 10, { ...POSE.inFila, gx: lerp(-0.2, -0.75, rampa(t, GRANDE + 0.9, GRANDE + 1.1)), chiuso: 0.12, pena: 0.4 }),
      bufalo(i, 4400, 1300, { seme: 3, yaw: -1.2, testaYaw: -1.2, testaPitch: 0.15 }),
    ];
  // la voce passa: ognuno si volta a dirla a quello dopo
  const passa = (k: number) => rampa(t, FILA + 0.2 + k * 0.55, FILA + 0.6 + k * 0.55);
  const dice = (k: number) => vaETorna(t, FILA + 0.45 + k * 0.55, FILA + 0.55 + k * 0.55, FILA + 0.95 + k * 0.55, FILA + 1.1 + k * 0.55) * (0.35 + 0.3 * Math.sin(t * 17 + k));
  return [
    ...corte(i, 660, POSTI),
    bufalo(i, 4260, 1300, { seme: 2, yaw: -1.05, testaYaw: lerp(0.4, -1.1, passa(0)), bocca: dice(0) }),
    mulo(i, 3640, TERRA, { seme: 2, basto: 3, yaw: -1.05, testaYaw: lerp(0.5, -1.1, passa(1)), bocca: dice(1) }),
    bue(i, 2980, 1300, { seme: 2, yaw: -1.05, testaYaw: lerp(0.5, -1.1, passa(2)), bocca: dice(2) }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "anguicorte_mercato_grande",
    fondale: fondaleFilm("ep11", "s07"),
    cielo: 3,
    mondoDa: 505,
    peso: true,
    terreno: true,
    tagli: [
      { fino: FILA, primoPiano: false },
      { fino: LEI, primoPiano: false },
      { fino: GRANDE, primoPiano: false },
      { fino: SA, primoPiano: false },
      { fino: 99, fuoco: "figure", primoPiano: false },
    ],
    camera: (i) => respiro(perTaglio(i, [
      { da: [PALO.x - 90, 420, 1.75], a: [PALO.x - 90, 412, 1.85], morbida: true },
      { da: [3960, 860, 0.84], a: [3130, 860, 0.84], morbida: true },
      { da: [2700, 900, 0.8], a: [2700, 905, 0.82] },
      { da: [3190, 880, 0.78], a: [3190, 880, 0.82], morbida: true },
      { da: [SACCHI.x + 10, 940, 1.9], a: [SACCHI.x + 10, 1010, 2.3], morbida: true },
    ]), i.mondo),
    luce: (i) => limone("s07", i.t / i.durata),
    meteo: () => ({ vento: 0.12, piena: 1 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "allerta", su: "una corda", dopo: 0.1 }, { chi: "zara", gesto: "sollievo", su: "tutta la differenza", dopo: 0.5, forza: 0.6 }], vita: { biscia: 0.2 } },
);
