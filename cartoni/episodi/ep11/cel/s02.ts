// s02 · Un imbuto (p.2): le lame di luce, i due in basso. Dall'alto le ombre dei mastini prendono posto. «Il mercato grande.»
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { TERRA } from "../../../cel/luoghi/anguicorte_telo";
import { quadro } from "../../../cel/inquadrature";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { rocco, zara } from "./comune";
import { tempi } from "./tempi";

const T = tempi("ep11", "s02");
const ALTO = T.quando("dalla forma");
const LEI = T.quando("Il mercato grande,") - 0.7;
const X = 1500;

function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 1) return [];
  if (i.taglio.n === 0) {
    const segue = rampa(t, 0.4, 2.4);
    return [
      zara(i, X, TERRA, { inPiedi: 0.55, acquattata: 0.35, yaw: 0.8, testaYaw: lerp(0.1, 0.95, segue), testaPitch: -0.2, gy: -0.4, gx: 0.3, orecchie: [-0.1, -0.1], sorriso: -0.15 }),
      rocco(i, 2260, TERRA, { yaw: -0.85, testaYaw: lerp(-0.9, -0.55, segue), testaPitch: 0.05, gy: -0.35, orecchie: [0.05, 0.05], sorriso: -0.15, pena: 0.3 }),
    ];
  }
  // a mezza voce: si volta verso di lui, e poi torna alla fessura
  const da = rampa(t, LEI + 0.15, LEI + 0.6);
  const poi = rampa(t, T.fine("Il mercato grande,") + 0.5, T.fine("Il mercato grande,") + 1.2);
  return [zara(i, X, TERRA, { yaw: 0.6, testaYaw: lerp(0.1, 0.72, da) - 1.25 * poi, testaPitch: lerp(0.02, -0.1, da), gy: -0.25 * da * (1 - poi), pup: 0.44, orecchie: [0.15, 0.2], sorriso: -0.2 })];
}
const Q = quadro("diffidenza", [{ x: X + 5, y: TERRA - 426, h: 230 }], { verso: 1, stringe: 1.05 });
export const regia: Regia = recita(
  {
    luogo: "anguicorte_telo",
    fondale: fondaleFilm("ep11", "s02"),
    mondoDa: 424,
    peso: true,
    terreno: true,
    tagli: [
      { fino: ALTO, primoPiano: false },
      { fino: LEI, primoPiano: false, luogo: "anguicorte_alto", sfuma: 0.8 },
      { fino: 99, fuoco: "figure", primoPiano: false },
    ],
    camera: (i) => {
      const c = perTaglio(i, [{ da: [1950, 850, 0.66], a: [1950, 830, 0.66], morbida: true }, { da: [1960, 1200, 0.47], a: [2560, 1200, 0.62], morbida: true }, Q]);
      return i.taglio.n === 1 ? c : respiro(c, i.mondo);
    },
    luce: (i) => luceFilm("ep11", "s02", i.t / i.durata),
    // le ombre prendono posto una per una mentre lo dice
    meteo: (i) => ({ vento: 0.12, nebbia: 0.25, piena: rampa(i.t, ALTO + 0.2, LEI - 1.1) }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "dubbio", su: "Il mercato grande,", dopo: 0.9 }] },
);
