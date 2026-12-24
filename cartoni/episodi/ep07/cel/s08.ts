// s08 · Detto è detto (p.5): l'orso fa la scorta che ha giurato di fare. Al centro, fermo, tutto nel muso. Il tasso gli
// passa accanto e non lo guarda; lui sì.
import { doppioPasso, passoDi } from "../../../cel/cast/orso/posa";
import { FALCATA_TASSO } from "../../../cel/cast/tasso/gesti";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, mulo, sta, tra, va } from "./comune";

function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) {
    const o = doppioPasso(i.t + 0.3);
    const d = 120 * i.t;
    return [
      mulo(i, 2, 900 + d, 1290, d, 1, { basto: 2 }),
      mulo(i, 3, 300 + d, 1290, d + 90, 1, { basto: 3 }),
      sta(i, "orso", 1, 1950 + o.strada * 0.75, 1350, { yaw: 1.15, testaYaw: 0.75, ritta: 0, fascia: 1, passo: o.passo, triste: 0.35, sorriso: -0.4, gx: 0.5, gy: -0.2 }, { bocca: "" }),
    ];
  }
  const u = i.t - i.taglio.da;
  const m = va(u, 0.3, 4.4, 900);
  // lo segue con gli occhi, poi con la testa; e torna alla breccia
  const segue = rampa(u, 1.2, 2.2);
  const dopo = da(i, "Detto è detto", 1, 1);
  return [
    sta(i, "tasso", 2, 2130 + m.d, 1290, { yaw: 1.3, testaYaw: 1.25, ritta: 0, passo: passoDi(m.d, FALCATA_TASSO), ampiezza: m.vivo }, { bocca: "" }),
    sta(i, "orso", 1, 2620, 1420, {
      yaw: 0.35, testaYaw: tra(tra(-0.45, 0.6, segue), 0.25, dopo), gx: tra(tra(-0.7, 0.6, rampa(u, 0.9, 1.7)), 0.1, dopo), gy: tra(0.1, 0.35, segue), testaPitch: 0.08 + 0.1 * dopo,
      fascia: 1, triste: 0.55, sorriso: -0.5, rabbia: 0.12,
    }, { bocca: "giurato", scala: 1.15 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s08"),
    luogo: "argine_via",
    mondoDa: 150,
    tagli: [{ fino: 4.95, primoPiano: false }, { fino: 99, primoPiano: false, fuoco: "figure" }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [2050, 930, 0.66], a: [2350, 930, 0.66] },
          { da: [2650, 960, 1.05], a: [2650, 930, 1.22], morbida: true },
        ]),
        i.mondo,
      ),
    meteo: () => ({ vento: 0.2, nebbia: 0.25, piena: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "orso", gesto: "malinconia", su: "Detto è detto", dopo: 0.9 }] },
));
