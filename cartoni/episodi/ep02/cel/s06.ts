// s06 · La ninna-nanna (p.3): Zara dorme; la canzone sale, la camera la lascia e va sul lago; poi torna da lei.
// Sopra i versi non parla nessuno: si guarda.
import { dorme, ombraSotto } from "../../../cel/cast/rocco/moto";
import { FUORI, TANA } from "../../../cel/luoghi/vespro_tana";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { ondeggia } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { att, dormeZara, luceLago, ombraDi } from "./vespro";

export const regia: Regia = popola(recita({
  luogo: "vespro_tana",
  fondale: fondaleFilm("ep02", "s06"),
  peso: true,
  inerzia: true,
  tagli: [
    { fino: 10.2, fuoco: "terra", primoPiano: false },
    { fino: 18.6, primoPiano: false, sfuma: 2 },
    { fino: 29.2, primoPiano: false, sfuma: 2.4 },
    { fino: 47, primoPiano: false, sfuma: 2.4 },
    { fino: 99, fuoco: "terra", primoPiano: false, sfuma: 2.4 },
  ],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [2670, 1150, 2.15], a: [2690, 1125, 1.75], morbida: true },
        { da: [2700, 1080, 1.5], a: [2690, 960, 1.15] },
        // la luna, e la sua strada sull'acqua
        { da: [960, 640, 1.2], a: [900, 860, 1.0], morbida: true },
        // il lago largo, e chi sta fuori a dormire in piedi
        { da: [1560, 890, 0.64], a: [2380, 1000, 0.92], morbida: true },
        { da: [2660, 1120, 1.7], a: [2630, 1140, 2.5], morbida: true },
      ]),
      i.mondo,
    ),
  luce: (i) => luceLago(i, "s06"),
  meteo: () => ({ vento: 0.1, nebbia: 0.25, luccichii: 0.4 }),
  attori(i) {
    const z = dormeZara(i, 1);
    // un orecchio si muove, come se la sentisse
    const sente = Math.max(0, ondeggia(i.mondo * 0.7, 5)) * 0.25;
    return [...(i.taglio.n > 2 ? [att("rocco", { x: FUORI.x, y: 1260 }, { ...dorme(i.mondo, 0.85), fiato: 0 })] : []), att("zara", { x: TANA.bocca.x, y: 1252 }, { ...z, orecchie: [0.3 + sente, 0.35], sorriso: i.taglio.n === 4 ? 0.35 : 0.15 })];
  },
  ombre: (i) => [...(i.taglio.n > 2 ? ombraSotto(FUORI.x, 1260, 0.85) : []), ombraDi(TANA.bocca.x, 1252, 240)],
// il fumo nei boschi no: di notte, accanto al muso di Rocco, pare il suo fiato
}), { quanto: 0.5, senza: ["fumo"] });
