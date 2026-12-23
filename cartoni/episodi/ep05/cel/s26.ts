// s26 · La fronte sul palo (p.16): sotto la luna, solo, la fronte e il corno contro il legno. Poi la tana, e Zara che c'è già.
import { dove } from "../../../cel/cast/rocco/moto";
import { MAESTRO, MOLO } from "../../../cel/luoghi/conca_molo_nuovo";
import { LUCE_TORCE } from "../../../cel/luoghi/forterocca/comune/fuochi";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { alla, detta, rocco, roccoVa, zara } from "./comune";
import { TIENE } from "./s20";

const FRONTE = { ...TIENE, pianta: 0, spinta: 0, testaPitch: 0.2, collo: 14 };
const R = { x: MAESTRO.x + 20 - dove(FRONTE, "base").x, y: MOLO.piedi + 40 };
const TANA = 10.25;
const Z = { x: 1980, y: 1330 };
function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 0) {
    const posa = rampa(t, alla(i, "un'ultima volta") - 0.6, alla(i, "un'ultima volta") + 0.7);
    const chiude = rampa(t, alla(i, "da solo") - 0.4, alla(i, "da solo") + 0.6);
    const arriva = alla(i, "un'ultima volta") - 1;
    // arriva piano, si ferma, appoggia
    if (t < arriva) return [roccoVa(i, R.x + 70, R.y, { da: arriva, durata: 0.01, passi: 0, yaw: -1.15 }, { testaYaw: 0, fiato: 0 })];
    return [rocco(i, R.x + 70 * (1 - posa), R.y, { ...FRONTE, collo: 14 * posa, testaPitch: lerp(0.12, 0.2, posa), chiuso: 0.96 * chiude, sorriso: 0.15 * chiude, fiato: 0, orecchie: [0.1 + 0.25 * chiude, 0.1 + 0.25 * chiude] })];
  }
  const taceva = detta(i, "raggiunse Zara");
  const guarda = rampa(t, taceva.da + 0.4, taceva.da + 1);
  const giu = rampa(t, alla(i, "lei non chiese") - 0.2, alla(i, "lei non chiese") + 0.8);
  return [
    zara(i, Z.x, Z.y, { yaw: 0.6, testaYaw: lerp(0.4, 0.85, guarda) - 0.35 * giu, testaPitch: lerp(0.05, -0.12, guarda) + 0.16 * giu, sorriso: 0.35 * guarda, gx: 0.4 * guarda * (1 - giu), chiuso: 0.35 * giu }),
    roccoVa(i, 3560, Z.y + 26, { da: TANA - 0.6, durata: 3.4, passi: 6, yaw: -1.1 }, { fiato: 0, sorriso: 0.2, orecchie: [0.1, 0.1] }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "conca_molo_nuovo",
    fondale: "notteLuna",
    cielo: 4,
    mondoDa: 800,
    peso: true,
    tagli: [{ fino: TANA, primoPiano: false }, { fino: 99, luogo: "forterocca_tana", primoPiano: false, sfuma: 1.5 }],
    camera: (i) => respiro(perTaglio(i, [{ da: [MAESTRO.x + 60, 860, 1.25], a: [MAESTRO.x + 60, 880, 0.8], morbida: true }, { da: [2440, 930, 0.9], a: [2440, 930, 0.93], morbida: true }]), i.mondo),
    luce: (i) => (i.taglio.n === 0 ? LUCI.notteLuna : LUCE_TORCE),
    meteo: () => ({ vento: 0.1 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "tenerezza", su: "lei non chiese", dopo: 0 }] },
);
