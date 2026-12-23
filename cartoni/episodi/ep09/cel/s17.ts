// s17 · Nomi al passato (p.13): a ogni nome si torna su Rocco, sempre uguale, un poco più lontano. E il fuoco cala.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { EP09 } from "../copione";
import { gira, rocco, tempi, zara } from "./comune";
import { CAMPO } from "./s07";
import { sodo } from "./s14";
import { SODO, seduto } from "./s16";

const T = tempi(EP09, "s17");
const NOMI = ["C'era il vecchio", "C'era la Sila", "C'era suo figlio"].map((n) => T.su(1, n));
/** Di quanto cala il fuoco: un poco a ogni nome. */
const cala = (t: number) => NOMI.reduce((a, n) => a + 0.17 * rampa(t, n + 0.9, n + 1.8), 0);
function attori(i: Istante): Attore[] {
  const { t } = i;
  const peso = rampa(t, NOMI[0], T.a(2));
  const guarda = rampa(t, T.da(3) - 0.3, T.da(3) + 0.3) - rampa(t, T.a(3) + 0.1, T.a(3) + 0.8);
  return [
    zara(i, CAMPO.zara, CAMPO.y + 10, { yaw: 1.1, testaYaw: 1, testaPitch: 0.04, gx: 0.35, orecchie: [0.3, 0.3], sorriso: -0.15 }),
    rocco(i, CAMPO.rocco, CAMPO.y, { ...seduto, gy: 0.05 + 0.1 * peso, pena: 0.35 + 0.35 * peso, orecchie: [0.2 + 0.25 * peso, 0.2 + 0.25 * peso], sorriso: -0.1 - 0.1 * peso }),
    sodo(i, SODO, CAMPO.y - 30, { yaw: -1.05, accucciato: 1, collo: lerp(-0.35, -0.1, guarda), testaYaw: lerp(-0.75, -1, guarda), testaPitch: lerp(0.24, 0.02, guarda), gx: -0.3 * guarda, gy: lerp(0.45, 0, guarda), triste: 0.35 + 0.3 * peso, sorriso: -0.2 }),
  ];
}
const R = { da: [2430, 900, 1.05], a: [2430, 900, 1.05] } as const;
export const regia: Regia = gira(T, {
  luogo: "aperto_campo",
  mondoDa: 430,
  // Sodo; Rocco dopo Brando; Sodo; Rocco dopo la Sila; Sodo; Rocco dopo il figlio; e poi Sodo, una faccia sola
  tagli: [
    { fino: T.a(0) + 0.15, primoPiano: false },
    { fino: T.su(1, "Brando.") + 0.55, primoPiano: false },
    { fino: T.a(1) - 0.9, primoPiano: false },
    { fino: T.su(2, "uno per uno") - 0.2, primoPiano: false },
    { fino: T.a(2) + 0.1, primoPiano: false },
    { fino: 99, primoPiano: false },
  ],
  camera: (i) => respiro(perTaglio(i, [
    { da: [3720, 1010, 1.05], a: [3700, 1010, 1.12], morbida: true },
    { da: [3690, 1010, 1.25], a: [3690, 1010, 1.25] },
    R,
    { da: [3690, 1010, 1.25], a: [3690, 1010, 1.25] },
    { da: [2600, 900, 0.82], a: [2620, 900, 0.8] },
    { da: [3690, 1000, 1.15], a: [3670, 1010, 1.45], morbida: true },
  ]), i.mondo),
  meteo: (i) => ({ vento: 0.2, piena: cala(i.t) }),
  attori,
}, { vita: { rocco: 0.4, bufalo: 0.7 } });
