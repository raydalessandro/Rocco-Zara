// s16 · In tre (p.15): due zampe diverse sulla stessa pietra, grandi uguali. Ferma. Attorno, la brina si ritira.
import type { Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { ZAMPE } from "../../../cel/luoghi/anguicorte_cerchio";
import { EP10 } from "../copione";
import { gira, tempi, zampa } from "./comune";

const T = tempi(EP10, "s16");
export const [LEI, LUI, TERZA] = ZAMPE;
/** Le due zampe posate: le stesse in s17. */
export const POSATE = (preme = 1): Cosa[] => [
  zampa({ chi: "zolla", x: LEI[0] - 30, y: LEI[1], angolo: 0.5, preme, scala: 0.8 }),
  zampa({ chi: "rocco", x: LUI[0] + 20, y: LUI[1], angolo: -0.5, preme, scala: 0.95 }),
];
const PORTA = { da: 0.5, a: T.su(0, "pietra") };
export const regia: Regia = gira(T, {
  luogo: "anguicorte_cerchio",
  mondoDa: 325,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([1930, 1100, 1.3], [1910, 1090, 1.5], i.taglio.u, true), i.mondo),
  meteo: (i) => ({ vento: 0, piena: 0.55 * rampa(i.t, PORTA.a + 0.4, i.durata + 0.5) }),
  attori: () => [],
  cose: (i: Istante) => {
    const u = rampa(i.t, PORTA.da, PORTA.a);
    const lascia = rampa(i.t, PORTA.a + 0.3, PORTA.a + 1.8);
    const [lei] = POSATE(rampa(i.t, 0, 1));
    const x = lerp(LUI[0] + 330, LUI[0] + 20, u);
    const y = lerp(LUI[1] + 250, LUI[1], u);
    return [
      lei,
      zampa({ chi: "rocco", x, y, angolo: -0.5, alza: 0.7 * (1 - u), preme: rampa(i.t, PORTA.a, PORTA.a + 0.8), scala: 0.95 }),
      // la proboscide lo tiene per il polso, e poi lo lascia
      zampa({ chi: "proboscide", x: x + 40 + 460 * lascia, y: y - 30 - 700 * lascia, angolo: 3.6, alza: lascia, scala: 0.75 }),
    ];
  },
});
