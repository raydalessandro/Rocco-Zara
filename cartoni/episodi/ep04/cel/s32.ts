// s32 · Uno che è avanti (p.19): Rèmolo solo, accanto alla pietra. Il nodo nuovo, il nodino vecchio, il cenno. E tre secondi.
import { passoCustode } from "../../../cel/cast/custode/posa";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { Y } from "./corte";
import { type Attore, ombra, pausa, quando, scena } from "./comune";

const { b } = scena("s32");
const [ferma, collo] = b;
const FERMO = quando(ferma, "accanto");
const NODI = pausa(ferma, collo) + 0.7;
const LUI = quando(collo, "e lo salutò") - 0.5;
export const CENNO = quando(collo, "con un cenno");
const X = 1640;
const V = 46;
const strada = (t: number) => V * Math.min(t, FERMO) + 14 * (1 - Math.exp(-3 * Math.max(0, t - FERMO)));
const C = { x: 1500, y: 860 };

export const regia: Regia = {
  luogo: "coppelle",
  fondale: "giorno",
  cielo: 6,
  tagli: [{ fino: NODI, primoPiano: false }, { fino: LUI, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "terra", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [1950, 960, 0.78], a: [1850, 1010, 1.05], morbida: true }, { da: [C.x + 30, C.y + 190, 1.35], a: [C.x + 470, C.y + 350, 1.7], morbida: true }, { da: [X + 130, 1030, 1.5], a: [X + 130, 1025, 1.75], morbida: true }]), i.mondo),
  luce: () => LUCI.giorno,
  meteo: () => ({ vento: 0.12, luccichii: 0.6 }),
  attori(i): Attore[] {
    if (i.taglio.n === 1) return [];
    const { t } = i;
    const giu = rampa(t, FERMO + 0.6, FERMO + 2.4);
    const lungo = Math.max(rampa(t, collo.da - 0.4, collo.da + 2.6), i.taglio.n === 2 ? 1 : 0);
    // il cenno: piano giù, un momento, piano su
    const cenno = rampa(t, CENNO - 0.2, CENNO + 0.7) * (1 - rampa(t, CENNO + 1.3, CENNO + 2.3));
    return [{ chi: "custode", x: X - V * FERMO + strada(t), y: Y + 26, posa: { yaw: lerp(1.15, 0.95, giu), testaYaw: lerp(1, 0.9, giu), collo: lerp(0.4, 1, lungo), testaPitch: 0.05 + 0.13 * giu + (i.taglio.n ? 0.12 : 0) + 0.3 * cenno, seduto: 0, passo: passoCustode(strada(t)) + 0.01, resp: Math.sin(i.mondo), sorriso: 0.35 * rampa(t, CENNO + 0.4, CENNO + 1.6), chiuso: Math.max(cenno * 0.95, batti(t, [3.2, 7.7, CENNO + 3.6])) } }];
  },
  ombre: (i) => (i.taglio.n === 1 ? [] : [ombra(X - V * FERMO + strada(i.q), Y + 20, 230, 0.5)]),
  cose: (i) =>
    i.taglio.n !== 1
      ? []
      : [
          { tipo: "pietra", piano: "dietro", dati: { ...C, acqua: 0.8, bagnata: 0.2 } },
          { tipo: "primo_nodo", dati: { x: C.x, y: C.y + 170, stretta: 1 } },
          { tipo: "nodino", dati: { x: C.x + 520, y: C.y + 385, scala: 1.1 } },
        ],
};
