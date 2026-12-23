// s22 · Prima tu, poi la zampa (p.15): Cervara si alza e mostra il passo, una volta, lentissima.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { alPasso, cervara, quando, va, zara } from "./comune";
import { FACCIA } from "./s17";

function attori(i: Istante): Attore[] {
  const { t } = i;
  const [, peso, mostra] = i.battute;
  const su = rampa(t, 0.5, 1.9);
  const g = rampa(t, peso.a + 0.1, peso.a + 1);
  const m = va(t, mostra.da - 0.9, i.durata - mostra.da + 0.9, 430);
  const tu = rampa(t, quando(peso, "Prima tu") - 0.2, quando(peso, "Prima tu") + 0.4) - rampa(t, quando(peso, "Poi la") - 0.1, quando(peso, "Poi la") + 0.3);
  return [
    zara(i, FACCIA.zara + 60, FACCIA.y, { storta: lerp(1, 0.3, su), involto: 0, yaw: -0.55, testaYaw: -0.8, testaPitch: lerp(-0.08, 0.1, g), gx: -0.5, gy: lerp(-0.2, 0.5, g), pup: 0.62, sorriso: 0.1 }),
    cervara(i, FACCIA.lei - m.d, FACCIA.y, {
      ...(m.d > 0 ? alPasso(m, -1.2, 1) : { ampiezza: 0 }),
      inPiedi: su,
      yaw: lerp(0.6, -1.2, g),
      testaYaw: lerp(0.75, -1.1, g),
      testaPitch: -0.03 + 0.12 * tu + 0.05 * g,
      male: 1 - su,
      triste: 0.6 * (1 - su),
      ciuffi: [0.8, 0.1],
      pup: 0.58,
      sorriso: 0.1,
    }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "coppelle",
    fondale: fondaleFilm("ep03", "s22"),
    mondoDa: 695,
    tagli: [{ fino: 8, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2230, 890, 1.15], a: [2220, 880, 1.28], morbida: true }, { da: [2050, 1000, 0.98], a: [1970, 1010, 1.08], morbida: true }]), i.mondo),
    luce: (i) => luceFilm("ep03", "s22", i.t / i.durata),
    peso: true,
    terreno: true,
    inerzia: true,
    meteo: () => ({ vento: 0.08, nebbia: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "capisce", su: "Poi la zampa", dopo: 0.5 }] },
);
