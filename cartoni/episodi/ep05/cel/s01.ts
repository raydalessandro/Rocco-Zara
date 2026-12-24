// s01 · Il ruggito (p.1): dal nero le zampe di Rocco sulla strada; poi si ferma, e un orecchio si gira a cercare da dove viene.
import { perTaglio, respiro, scossa } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { alPasso, alla, rocco, roccoVa, va, zara } from "./comune";

const STACCO = 5.6;
function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 0) return [roccoVa(i, 1500, 1500, { da: -0.6, durata: 7.6, passi: 14, yaw: 1.25 })];
  // si sono fermati: lui la sente sotto le zampe, abbassa il muso, poi lo rialza verso la valle
  const terra = rampa(t, alla(i, "nelle zampe") - 0.2, alla(i, "nelle zampe") + 0.6);
  const su = rampa(t, alla(i, "nelle orecchie") - 0.1, alla(i, "nelle orecchie") + 0.7);
  const m = va(t, STACCO - 1.6, 3.2, 620);
  return [
    rocco(i, 3560, 1290, {
      yaw: 0.95, testaYaw: lerp(0.8, 0.95, su), testaPitch: 0.12 + 0.24 * terra * (1 - su) - 0.1 * su, gx: 0.4, gy: 0.6 * terra * (1 - su),
      orecchie: [0.1 - 0.35 * su, 0.35 * terra * (1 - su) - 0.2 * su], pup: lerp(0.5, 0.6, su), zampaAlta: 0.18 * terra * (1 - su),
    }),
    zara(i, 3480 + m.d, 1390, { ...alPasso(m, 1.1), inPiedi: 1, testaYaw: lerp(1, 0.7, su), testaPitch: -0.12 * su, gx: 0.3 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "soglia_conca",
    fondale: "giorno",
    cielo: 3,
    mondoDa: 60,
    peso: true,
    terreno: true,
    tagli: [{ fino: STACCO, fuoco: "terra", primoPiano: false, luogo: "forterocca" }, { fino: 9.3, primoPiano: false, sfuma: 1.2 }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => {
      const c = respiro(perTaglio(i, [
        { da: [1660, 1380, 1.5], a: [2420, 1370, 1.36] },
        { da: [3860, 930, 0.92], a: [3860, 890, 0.8], morbida: true },
        { da: [3730, 760, 1.05], a: [3750, 750, 1.14], morbida: true },
      ]), i.mondo);
      // la terra trema a ogni colpo d'acqua, pianissimo
      return i.taglio.n === 0 ? scossa(c, i.t, 3.4, 5, 1.4) : c;
    },
    luce: (i) => luceFilm("ep05", "s01", i.t / i.durata),
    meteo: () => ({ vento: 0.15, nebbia: 0.8 }),
    velo: (i) => (i.t < 3 ? { colore: "#12110f", forza: 1 - rampa(i.t, 0.6, 2.8) } : null),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "allerta", su: "nelle orecchie", dopo: 0.3 }, { chi: "zara", gesto: "annusa", su: "acqua che cade", dopo: 0.4 }] },
));
