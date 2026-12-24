// s21 · Anelli non suoi (p.15): il dito del Montanaro sulle corna; poi, senza accorgersene, sui cerchi della lastra. Gli
// stessi. Si ferma. Guarda il cielo.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, sta, tra } from "./comune";

function attori(i: Istante): Attore[] {
  const passa = liscio(da(i, "dalle corna", 0, 1.3));
  const conta = 2 + 2.6 * rampa(i.t, 0, 2);
  // sulla pietra: lo zoccolo segue i cerchi
  const a = i.t * 1.7;
  const cielo = liscio(da(i, "non erano suoi", 0.5, 1.3));
  const molla = 1 - liscio(da(i, "non erano suoi", 0.6, 0.8));
  return [
    sta(i, "montanaro", 1, 1880, 1235, {
      yaw: 0.62, testaYaw: tra(tra(0.6, 0.7, passa), 0.45, cielo), testaPitch: tra(tra(0.12, 0.5, passa), -0.34, cielo), gx: 0.2, gy: tra(tra(0.1, 0.6, passa), -0.6, cielo),
      ...(passa < 0.5 ? { conta, zoccoloSu: 1 - 2 * passa } : { zoccoloA: [-14 + 16 * Math.cos(a), -16, 104 + 14 * Math.sin(a)], zoccoloSu: (2 * passa - 1) * molla }), collo: -0.45 * passa * (1 - cielo),
    }, { bocca: "" }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s21"),
    luogo: "pietre_incise_lastra",
    mondoDa: 466,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2000, 880, 1.3], a: [2040, 890, 1.12], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.12 }),
    attori,
  },
  { gesti: [{ chi: "montanaro", gesto: "capisce", su: "e contava", dopo: 0.6, forza: 0.7 }], vita: 0.6 },
), { quanto: 0.3 });
