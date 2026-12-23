// s23 · Una tigre bianca (p.15): neve e cielo; Toraki piccolo in basso, e accanto un posto vuoto, dalla parte dove guarda.
// Si ferma a metà d'un nodo. Poi lo finisce, e va.
import { passoFelino } from "../../../cel/cast/leonessa/posa";
import { giroDoppio } from "../../../cel/cast/toraki/index";
import { PIETRA_NUDA, TERRA } from "../../../cel/luoghi/neve_antica";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { NOTTE, da, dice, sta, tra, va } from "./comune";

const X = PIETRA_NUDA.x - 620;
function attori(i: Istante): Attore[] {
  const ferma = dice(i, "si fermò");
  const alza = liscio(da(i, "Alzò il muso", -0.7, 1.3));
  const torna = liscio(da(i, "Poi finì", -0.2, 0.9));
  const va1 = dice(i, "riprese la strada") - 0.1;
  const su = liscio(rampa(i.t, va1 - 0.7, va1 + 0.1));
  const m = va(i.t, va1, 9, 1050);
  const lavora = (1 - su) * (1 - 0.35 * alza * (1 - torna));
  // due giri prima di fermarsi a metà; gli altri due alla fine
  const giro = i.t < ferma ? (i.t - ferma) * 3.4 : 0.5 * Math.min(1, i.t - ferma) + giroDoppio(i.t, dice(i, "Poi finì") + 0.2, Math.max(0.9, va1 - dice(i, "Poi finì") - 0.8));
  const guarda = alza * (1 - torna);
  return [
    sta(i, "toraki", 4, X - m.d, TERRA, {
      yaw: tra(tra(0.7, 0.75, alza), -1.25, su), testaYaw: tra(tra(0.55, 0.95, guarda), -1.15, su), testaPitch: tra(tra(0.24, -0.24, guarda), 0.05, su), gx: tra(tra(0.3, 0.45, guarda), -0.3, su), gy: tra(tra(0.7, -0.35, guarda), 0, su),
      annoda: lavora, giro, collo: 0.5 * guarda, orecchie: [0.05, 0.05], pup: 0.45 + 0.1 * guarda, inPiedi: su, passo: m.d > 0 ? passoFelino("toraki", m.d) : 0, ampiezza: m.vivo, triste: 0.25 * guarda,
    }),
  ];
}
export const regia: Regia = recita(
  {
    ...NOTTE,
    luce: () => LUCI.notteLuna,
    luogo: "neve_antica",
    mondoDa: 450,
    tagli: [{ fino: 6.65, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2420, 880, 0.62], a: [2420, 890, 0.65], morbida: true }, { da: [2260, 960, 0.9], a: [2180, 930, 0.8], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.3, nebbia: 0.3 }),
    attori,
  },
  { vita: 0.7 },
);
