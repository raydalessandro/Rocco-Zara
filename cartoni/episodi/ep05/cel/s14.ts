// s14 · Volevo (p.8): Rocco in mezzo all'acqua bassa, mezzo molo attorno, tutti voltati. Una cesta gli arriva al fianco e ci resta.
import { ACQUA_BASSA } from "../../../cel/luoghi/conca_molo_rotto";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { luceFilm } from "../../../film/colori";
import { alla, detta, muto, rocco } from "./comune";

const A = ACQUA_BASSA;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const scusa = detta(i, "Scusa");
  const su = rampa(t, scusa.da - 0.4, scusa.da + 0.1) - rampa(t, alla(i, "Voleva aiutare") - 0.6, alla(i, "Voleva aiutare") + 0.6);
  const cesta = rampa(t, alla(i, "Aveva aiutato") - 0.6, alla(i, "Aveva aiutato") + 0.2);
  // le spalle di chi guarda dalla riva di qua, ai due bordi
  const via = rampa(t, detta(i, "Volevo—").a + 0.2, detta(i, "Volevo—").a + 1.6);
  return [
    rocco(i, A.x + 100, A.y, { yaw: -0.85, testaYaw: lerp(-0.85, -0.6, su), testaPitch: lerp(0.42, 0.18, su), collo: lerp(44, 14, su), acqua: 96, bagnato: 0.35, gx: lerp(-0.1, -0.4, su) + 0.4 * cesta, gy: lerp(0.8, 0, su), pena: 1, sorriso: -0.4, orecchie: [0.75, 0.75], pup: 0.48 }),
    muto(i, 2080, 1930, { seme: 1, yaw: lerp(2.1, 2.9, via), testaYaw: lerp(1.9, 2.9, via) }, { scala: 1.5, appoggia: false }),
    muto(i, 4300, 1960, { seme: 2, yaw: lerp(-2.2, -2.9, via), testaYaw: lerp(-2, -2.9, via) }, { scala: 1.55, appoggia: false }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "conca_molo_rotto",
    fondale: "giorno",
    cielo: 7,
    mondoDa: 410,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [3190, 1080, 0.76], a: [3190, 1080, 0.76] }]), i.mondo),
    luce: (i) => luceFilm("ep05", "s14", i.t / i.durata),
    meteo: () => ({ vento: 0.12 }),
    attori,
    cose: (i) => {
      const k = rampa(i.t, 0.5, alla(i, "Aveva aiutato") + 0.2);
      return [{ tipo: "cestino", piano: "davanti", dati: { x: lerp(2380, A.x - 190, k), y: A.y + 6 + 5 * Math.sin(i.mondo * 1.7), w: 170, gira: 0.09 * Math.sin(i.mondo * 1.3) + 0.12, piena: "niente", seme: 90, galleggia: 1 } }];
    },
  },
  { gesti: [{ chi: "rocco", gesto: "malinconia", su: "Aveva aiutato", dopo: 0.4 }] },
);
