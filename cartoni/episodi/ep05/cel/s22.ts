// s22 · Prova (p.14): come s10, la nocca ferma al centro. Poi il peso, un poco alla volta. Il molo non si muove; i musi attorno, sì.
import { POSE, dove } from "../../../cel/cast/rocco/moto";
import { MAESTRO, MOLO } from "../../../cel/luoghi/conca_molo_nuovo";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { luceFilm } from "../../../film/colori";
import { SUL_MOLO, alla, capocorda, detta, muto, rocco, zara } from "./comune";

const TOCCA = { ...POSE.misura, yaw: -1, testaYaw: -0.85, avanti: 40, zampaAlta: 1.1 };
const D = dove(TOCCA, "zampa");
/** La stessa posa e lo stesso posto servono a s23. */
export const R = { x: MAESTRO.x + MAESTRO.g / 2 + 58 - D.x, y: SUL_MOLO };
const NOCCA = { x: R.x + D.x, y: R.y + D.y };
function attori(i: Istante): Attore[] {
  const { t } = i;
  const su = rampa(t, alla(i, "Appoggiò") - 0.5, alla(i, "Appoggiò") + 0.7);
  const tenne = detta(i, "Il molo tenne");
  const peso = rampa(t, alla(i, "Appoggiò") + 1.8, tenne.da - 0.2);
  const sollievo = rampa(t, tenne.da + 0.3, tenne.da + 1.3);
  return [
    zara(i, 1790, MOLO.piedi + 10, { yaw: 0.8, testaYaw: 0.85, testaPitch: -0.05, sorriso: 0.5 * sollievo }),
    muto(i, 2020, MOLO.piedi, { seme: 1, yaw: 0.9, testaYaw: 0.9, collo: 0.35 * peso * (1 - sollievo), sorpresa: 0.5 * peso * (1 - sollievo), sorriso: 0.3 * sollievo }),
    capocorda(i, 2250, MOLO.piedi + 16, { ritta: 1, yaw: 0.7, testaYaw: 0.75, testaPitch: lerp(-0.12, 0.05, sollievo), sorpresa: 0.4 * peso * (1 - sollievo) }),
    rocco(i, R.x, R.y, {
      ...TOCCA, nocca: su, zampaAlta: 1.1 * su, avanti: 40 * su, spinta: 0.6 * peso, collo: 22 * peso, testaPitch: lerp(0.18, 0.28, peso) - 0.12 * sollievo, gy: 0.5 - 0.4 * sollievo, pena: 0.4 * peso * (1 - sollievo), sorriso: 0.4 * sollievo,
    }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "conca_molo_nuovo",
    fondale: "tardoPomeriggio",
    cielo: 1,
    mondoDa: 680,
    peso: true,
    terreno: true,
    tagli: [{ fino: 3.8, primoPiano: false }, { fino: 9.1, fuoco: "terra", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2600, 900, 0.76], a: [2600, 900, 0.76] }, { da: [NOCCA.x + 190, NOCCA.y - 250, 1.38], a: [NOCCA.x + 190, NOCCA.y - 250, 1.38] }, { da: [2540, 920, 0.88], a: [2540, 920, 0.9] }]), i.mondo),
    luce: (i) => luceFilm("ep05", "s22", i.t / i.durata),
    meteo: () => ({ vento: 0.1 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "sollievo", su: "Il molo tenne", dopo: 0.3 }] },
);
