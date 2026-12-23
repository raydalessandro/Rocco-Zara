// s26 · Nessuno disse ladro (p.17): Brénta guarda in basso, lontano. La barca al molo, col telo di canne scostato.
import { barca } from "../../../cel/inserti/barca/bordo";
import { ACQUA, MOLO } from "../../../cel/luoghi/rivalba_molo";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { POSTI, Y, cervara } from "./corte";
import { type Attore, ombra, pausa, quando, scena } from "./comune";

const { b } = scena("s26");
const [ladro, guarda] = b;
const VOLTA = pausa(ladro, guarda);
const MOLO_ = quando(guarda, "giù al molo") - 0.6;
const LEI = quando(guarda, "che ti ha tradito") - 0.3;
const qui = (t: number) => barca({ x: MOLO.barca, y: ACQUA, t, fermo: 1, onda: 0.5, telo: 1, scostato: 1 });

export const regia: Regia = {
  luogo: "coppelle",
  fondale: "albaLavata",
  cielo: 4,
  tagli: [{ fino: MOLO_, fuoco: "terra", primoPiano: false }, { fino: LEI, luogo: "rivalba_molo", sfuma: 0.8, primoPiano: false }, { fino: 99, fuoco: "terra", sfuma: 0.6, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [1430, 985, 1.25], a: [1440, 990, 1.4], morbida: true }, { da: [1220, 1000, 0.85], a: [1100, 1030, 1.02], morbida: true }, { da: [1470, 1000, 1.85], a: [1470, 1000, 2.0], morbida: true }]), i.mondo),
  luce: () => LUCI.albaLavata,
  meteo: () => ({ vento: 0.12, luccichii: 0.35, nebbia: 0.15 }),
  attori(i): Attore[] {
    if (i.taglio.n === 1) return [];
    const { t } = i;
    // prima guarda la custodia, poi si volta dall'altra parte, verso il lago
    const v = rampa(t, VOLTA - 0.4, VOLTA + 0.7);
    const giu = rampa(t, VOLTA + 0.4, VOLTA + 1.6);
    const brenta: Attore = { chi: "brenta", x: POSTI.brenta, y: Y + 10, posa: { yaw: lerp(0.75, -0.45, v), testaYaw: lerp(0.8, -0.7, v), testaPitch: 0.08 + 0.16 * giu, gy: 0.4 * giu, pena: 0.7 * giu, sorriso: -0.3 * giu, resp: Math.sin(i.mondo * 1.8), chiuso: Math.max(0.12 * giu, batti(t, [ladro.a, LEI + 1.1])) } };
    return i.taglio.n ? [brenta] : [cervara(i), brenta];
  },
  ombre: (i) => (i.taglio.n === 1 ? [] : [ombra(POSTI.brenta, Y + 8, 120, 0.4), ombra(POSTI.cervara, Y, 200, 0.45)]),
  cose: (i) => (i.taglio.n === 1 ? [qui(i.t).dietro, qui(i.t).davanti] : []),
};
