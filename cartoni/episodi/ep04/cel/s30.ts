// s30 · Il nodino vecchio (p.18): la zampa scorre sul bordo e si ferma. Lo riconosce prima degli occhi.
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { batti, lerp, liscio, rampa } from "../../../cel/motore/numeri";
import { Y } from "./corte";
import { type Attore, ombra, pausa, quando, scena, zaraFerma } from "./comune";

const { b } = scena("s30");
const [trova, riconosce] = b;
const MACRO = quando(trova, "la zampa") + 0.5;
/** La zampa si ferma sul nodino mentre la voce lo nomina. */
const TROVA = quando(trova, "un nodino");
const LEI = pausa(trova, riconosce) + 0.4;
const APRE = quando(riconosce, "come si riconosce") - 0.2;
const C = { x: 1500, y: 860 };
const N = { x: C.x + 520, y: C.y + 385 };
const X = 1700;
/** Il bordo della tavola sotto le dita, da sinistra fino al nodino. */
const scorre = (t: number) => liscio(rampa(t, MACRO - 0.6, TROVA));

export const regia: Regia = {
  luogo: "coppelle",
  fondale: "albaLavata",
  cielo: 6,
  tagli: [{ fino: MACRO, primoPiano: false }, { fino: LEI, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "terra", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [1830, 1010, 1.1], a: [1840, 1040, 1.3], morbida: true }, { da: [C.x + 300, C.y + 345, 1.3], a: [N.x - 30, N.y - 30, 1.9], morbida: true }, { da: [X + 60, 990, 1.6], a: [X + 60, 985, 1.85], morbida: true }]), i.mondo),
  luce: () => mescolaLuce(LUCI.albaLavata, LUCI.giorno, 0.7),
  meteo: () => ({ vento: 0.06, luccichii: 0.5 }),
  attori(i): Attore[] {
    if (i.taglio.n === 1) return [];
    const { t } = i;
    // gli occhi restano chiusi finché la zampa non ha capito
    const apre = rampa(t, APRE, APRE + 0.3);
    const dopo = i.taglio.n === 2;
    const piega = rampa(t, APRE + 0.6, APRE + 1.8);
    return [{ chi: "zara", x: X, y: Y + 14, posa: { ...zaraFerma(i, 1, [1.5]), inPiedi: 0, coda: 0, yaw: 0.8, testaYaw: 0.65, tocca: 1, scorre: dopo ? 0.5 : lerp(-0.8, 0.2, liscio(rampa(t, 0.4, MACRO + 0.6))), testaPitch: dopo ? lerp(0.1, 0.16, apre) : 0.2, gy: 0.7, orecchie: dopo ? [lerp(0.25, -0.1, apre), lerp(0.25, -0.1, apre)] : [0, 0], chiuso: dopo ? Math.max(1 - apre, batti(t, [APRE + 2.6])) : batti(t, [1.5]), pena: 0.25 * piega, sorriso: 0.1 + 0.35 * piega, pup: 0.6 } }];
  },
  ombre: (i) => (i.taglio.n === 1 ? [] : [ombra(X, Y + 12, 210, 0.45)]),
  cose(i) {
    if (i.taglio.n !== 1) return [];
    const k = scorre(i.q);
    const fermo = rampa(i.q, TROVA, TROVA + 0.4);
    return [
      { tipo: "pietra", piano: "dietro", dati: { ...C, acqua: 1, bagnata: 0.6 } },
      { tipo: "nodino", dati: { ...N, scala: 1.1 } },
      { tipo: "zampa", dati: { x: lerp(N.x - 560, N.x - 58, k), y: lerp(N.y + 60, N.y + 34, k), angolo: 0.7, preme: 0.25 + 0.5 * fermo * (0.7 + 0.3 * Math.sin(i.q * 2.2)), scala: 0.8 } },
    ];
  },
};
