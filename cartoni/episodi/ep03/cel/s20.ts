// s20 · Tu almeno (p.14): due schiene davanti ai segni. A lungo niente. Poi la voce, senza voltarsi.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { cervara, zara } from "./comune";
import { SPALLE } from "./s17";
import { STORTA } from "./s18";

function attori(i: Istante): Attore[] {
  const [, tu] = i.battute;
  const sente = rampa(i.t, tu.da + 0.3, tu.da + 0.7);
  return [
    zara(i, SPALLE.zara, SPALLE.y, { storta: 1, involto: 0, yaw: 2.85, testaYaw: 2.7, testaPitch: 0.08 - 0.08 * sente, testaRoll: 0.05 - 0.04 * sente, orecchie: [0.15 - 0.2 * sente, 0.1 - 0.15 * sente] }),
    cervara(i, SPALLE.lei, SPALLE.y, { ...STORTA, yaw: 2.85, testaYaw: 2.8, testaPitch: 0.16 - 0.12 * rampa(i.t, tu.da - 0.9, tu.da) + 0.14 * rampa(i.t, tu.a, tu.a + 1.2), orecchie: [0.3, 0] }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "coppelle",
    fondale: fondaleFilm("ep03", "s20"),
    mondoDa: 655,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra([2200, 1130, 1.0], [2210, 1110, 1.2], i.taglio.u, true), i.mondo),
    luce: (i) => luceFilm("ep03", "s20", i.t / i.durata),
    peso: true,
    terreno: true,
    inerzia: true,
    meteo: () => ({ vento: 0.08, nebbia: 0.22 }),
    attori,
  },
);
