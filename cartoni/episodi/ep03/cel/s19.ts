// s19 · Per compagnia (p.13): Cervara parla alle conche. La frase si ferma a metà. Zara arriva e si siede, storta anche lei.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { alPasso, cervara, va, zara } from "./comune";
import { FACCIA, SPALLE } from "./s17";
import { STORTA } from "./s18";

function attori(i: Istante): Attore[] {
  const { t } = i;
  const [, uno, cade, siede] = i.battute;
  if (i.taglio.n === 0) {
    const c = rampa(t, uno.a, uno.a + 1);
    return [cervara(i, FACCIA.lei, FACCIA.y, { ...STORTA, yaw: 0.6, testaYaw: lerp(0.4, 0.6, c), testaPitch: 0.1 + 0.12 * c, gy: 0.5 + 0.2 * c, orecchie: [0.2 * c, 0.2 * c], chiuso: batti(t, [3.3, uno.a + 1.1]) })];
  }
  // da dietro, in punta di zampe; si gira, e si lascia andare giù
  const arriva = siede.da + 0.4;
  const m = va(t, cade.da + 0.2, arriva - cade.da - 0.2, 620);
  const g = rampa(t, arriva - 0.1, arriva + 0.9);
  const giu = rampa(t, arriva + 0.7, arriva + 1.7);
  const male = rampa(t, siede.a - 1.9, siede.a - 0.7);
  const sente = rampa(t, arriva, arriva + 0.3) - rampa(t, arriva + 0.9, arriva + 1.5);
  return [
    zara(i, SPALLE.zara - 620 + m.d, SPALLE.y, { ...alPasso(m, 1.15, 0.6), inPiedi: 1 - giu, yaw: lerp(1.15, 2.85, g), testaYaw: lerp(1.05, 2.7, g), storta: male, testaPitch: 0.08 * male, testaRoll: 0.05 * male, involto: 0 }),
    cervara(i, SPALLE.lei, SPALLE.y, { ...STORTA, yaw: 2.85, testaYaw: 2.8 + 0.2 * sente, orecchie: [0.3 - 0.35 * sente, 0.2 * sente] }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "coppelle",
    fondale: fondaleFilm("ep03", "s19"),
    mondoDa: 632,
    tagli: [{ fino: 9.7, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2090, 890, 1.5], a: [2090, 880, 1.7], morbida: true }, { da: [2180, 1130, 0.9], a: [2190, 1130, 0.98], morbida: true }]), i.mondo),
    luce: (i) => luceFilm("ep03", "s19", i.t / i.durata),
    peso: true,
    terreno: true,
    inerzia: true,
    meteo: () => ({ vento: 0.08, nebbia: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "cervara", gesto: "malinconia", su: "e nessuno", dopo: 0.5 }] },
), { quanto: 0.3 });
