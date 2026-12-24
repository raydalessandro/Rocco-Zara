// s08 · Si attraversa (p.4): dal basso, il masso e il guscio; il collo esce piano. Poi si guarda dove guarda lui.
import { fermo, ombraSotto } from "../../../cel/cast/rocco/moto";
import { CUSTODE } from "../../../cel/luoghi/vespro_riva";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import type { PosaCustode } from "../../../cel/cast/custode/posa";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { att, ciglia, frase, luceLago, ombraDi, quando, zaraSta } from "./vespro";

const Y = 1276;
const X_ZARA = CUSTODE.x - 800;
const X_ROCCO = CUSTODE.x - 1460;

function custode(i: Istante): PosaCustode {
  const [ascolta, passaggio, indica] = [frase(i, "li ascoltò"), frase(i, "Di passaggio"), frase(i, "Indicò")];
  const { t } = i;
  const esce = rampa(t, ascolta.da - 0.4, ascolta.a - 0.6);
  const prende = rampa(t, passaggio.da - 0.9, passaggio.da - 0.35) - rampa(t, passaggio.da - 0.2, passaggio.da + 0.5);
  const acqua = rampa(t, indica.da - 0.3, indica.da + 1.3);
  return {
    rivalba: true,
    yaw: -0.75,
    testaYaw: lerp(-0.45, -1.25, acqua),
    testaPitch: 0.24 * (1 - acqua) + 0.1 * acqua,
    gx: -0.4,
    gy: 0.5 * (1 - acqua),
    collo: lerp(0.08, 0.85, esce) + 0.12 * acqua,
    respiro: prende,
    bocca: i.bocca("custode"),
    chiuso: Math.max(0.2, ciglia(i, "custode", [4.4, 9.8, 16.2, 18.4])),
  };
}

export const regia: Regia = popola(recita(
  {
    luogo: "vespro_riva",
    fondale: fondaleFilm("ep02", "s08"),
    peso: true,
    inerzia: true,
    cielo: 1,
    tagli: [
      { fino: 6.3, primoPiano: false },
      { fino: 12.1, primoPiano: false },
      { fino: 17.5, fuoco: "figure", primoPiano: false },
      { fino: 99, primoPiano: false },
    ],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [CUSTODE.x - 800, 900, 0.7], a: [CUSTODE.x - 720, 890, 0.76] },
          { da: [CUSTODE.x - 130, CUSTODE.y - 60, 1.25], a: [CUSTODE.x - 130, CUSTODE.y - 90, 1.4], morbida: true },
          { da: [CUSTODE.x - 190, CUSTODE.y - 130, 1.95], a: [CUSTODE.x - 200, CUSTODE.y - 135, 2.15] },
          // e la camera va dove guarda lui
          { da: [CUSTODE.x - 330, 860, 1.0], a: [1900, 890, 0.66], morbida: true },
        ]),
        i.mondo,
      ),
    luce: (i) => luceLago(i, "s08"),
    meteo: () => ({ vento: 0.25, nebbia: 0.35, luccichii: 0.35 }),
    attori(i) {
      const f = fermo(i.mondo, 0.85);
      const E = zaraSta(i, [2.6, 6.1, 19]);
      const via = rampa(i.t, quando(i, "Indicò") + 0.3, quando(i, "Indicò") + 1.4);
      return [
        att("custode", CUSTODE, custode(i)),
        att("rocco", { x: X_ROCCO, y: Y - 8 }, { ...f, testaYaw: lerp(0.8, -0.6, via), testaPitch: -0.12 * (1 - via), gx: 0.3, gy: -0.4, chiuso: ciglia(i, "rocco", [3.4, 5.6]), sorriso: 0.1 }),
        att("zara", { x: X_ZARA, y: Y + 8 }, { ...E, yaw: 0.85, testaYaw: lerp(0.85, -0.5, via), testaPitch: lerp(-0.26, -0.05, via), gx: lerp(0.4, -0.4, via), gy: lerp(-0.5, 0, via) }),
      ];
    },
    ombre: () => [...ombraSotto(X_ROCCO, Y - 8, 0.85), ombraDi(X_ZARA, Y + 8, 210)],
  },
  {
    gesti: [
      { chi: "zara", gesto: "capisce", su: "si attraversa", dopo: 0.4 },
      { chi: "rocco", gesto: "allerta", su: "si attraversa", dopo: 0.7, forza: 0.6 },
    ],
  },
));
