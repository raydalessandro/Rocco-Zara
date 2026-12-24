// s17 sul set · Nomi al passato (p.13): campo e controcampo fermi. A ogni nome si torna su Rocco, stessa inquadratura, un
// poco più lontana, e il fuoco cala. Un movimento solo, il più lento di tutti: verso Sodo, su «aveva una faccia sola».
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { EP09 } from "../copione";
import { rocco, tempi, zara } from "../cel/comune";
import { sodo } from "../cel/s14";
import { seduto } from "../cel/s16";
import { A_TERRA, ROCCO, SODO, ZARA, sulSet } from "./comune";

const T = tempi(EP09, "s17");
const NOMI = ["C'era il vecchio", "C'era la Sila", "C'era suo figlio"].map((n) => T.su(1, n));
const cala = (t: number) => NOMI.reduce((a, n) => a + 0.17 * rampa(t, n + 0.9, n + 1.8), 0);
function attori(i: Istante): Attore[] {
  const { t } = i;
  const peso = rampa(t, NOMI[0], T.a(2));
  const guarda = rampa(t, T.da(3) - 0.3, T.da(3) + 0.3) - rampa(t, T.a(3) + 0.1, T.a(3) + 0.8);
  return [
    zara(i, ...ZARA, { yaw: 1.3, testaYaw: 1.35, testaPitch: 0.04, gx: 0.05, orecchie: [0.3, 0.3], sorriso: -0.15 }),
    rocco(i, ...ROCCO, { ...seduto, yaw: 1.3, testaYaw: 1.5, gx: 0, gy: 0.05 + 0.1 * peso, pena: 0.35 + 0.35 * peso, orecchie: [0.2 + 0.25 * peso, 0.2 + 0.25 * peso], sorriso: -0.1 - 0.1 * peso }),
    sodo(i, ...SODO, { yaw: -1.5, accucciato: 1, collo: lerp(-0.35, -0.1, guarda), testaYaw: lerp(-1.15, -1.45, guarda), testaPitch: lerp(0.24, 0.02, guarda), gx: 0, gy: lerp(0.45, 0, guarda), triste: 0.35 + 0.3 * peso, sorriso: -0.2 }),
  ];
}
const lui = (testa: number) => A_TERRA.controcampo("vergogna", 1, { testa, posto: 0.6, stringe: 1, alto: 0.46, sopra: 30 });
/** Rocco: sempre la stessa inquadratura, ogni volta un passo più indietro. */
const rocco3 = [0.46, 0.38, 0.31].map((testa) => A_TERRA.controcampo("nostalgia", 0, { testa, stringe: 1, fuori: 62, posto: 0.4, alto: 0.47 }));
const MOSSE = [
  lui(0.3),
  rocco3[0],
  lui(0.3),
  rocco3[1],
  lui(0.3),
  rocco3[2],
  A_TERRA.campo("quiete", { tra: 0.42, testa: 0.3, sopra: 90, alto: 0.44, lente: 1750 }),
  A_TERRA.controcampo("vergogna", 1, { testa: 0.36, posto: 0.55, stringe: 1.24, alto: 0.46, sopra: 10, fuori: 24 }),
];
export const regia: Regia = sulSet(T, {
  mondoDa: 430,
  // Sodo; Rocco dopo Brando; Sodo; Rocco dopo la Sila; Sodo; Rocco dopo il figlio; tutti e due; e Sodo, una faccia sola
  tagli: [
    { fino: T.su(1, "Brando.") + 0.3 },
    { fino: T.su(1, "C'era la Sila") + 0.1 },
    { fino: T.su(1, "Sila.") + 0.45 },
    { fino: T.su(1, "C'era suo figlio") + 0.5 },
    { fino: T.a(1) + 0.15 },
    { fino: T.su(2, "come pesi") - 0.1 },
    { fino: T.a(4) + 0.15 },
    { fino: 99 },
  ],
  obiettivo: (i) => MOSSE[i.taglio.n].a(i.taglio.u),
  sfoca: (i) => [3.5, 4, 3.5, 3.5, 3.5, 3, 1, 4][i.taglio.n],
  meteo: (i) => ({ vento: 0.2, piena: cala(i.t) }),
  attori,
}, { vita: { rocco: 0.4, bufalo: 0.7 } });
