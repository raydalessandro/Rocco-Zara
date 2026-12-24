// s17 · Cosa portate? (p.11): le zampe di Brénta per una volta ferme. Zara guarda attorno: acqua da ogni parte.
import { ACQUA } from "../../../cel/luoghi/vespro_largo";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { FERMA, brentaSta, centro, equipaggio, inMezzo, luceLago, quando, roccoFermo, zaraSta } from "./vespro";

/** Alla fine, da lontano: attorno a loro c'è solo acqua. */
const barca = (i: Istante) => inMezzo(i, i.taglio.n === 2 ? { y: ACQUA - 130, scala: 0.38 } : {});

export const regia: Regia = popola(recita(
  {
    luogo: "vespro_largo",
    fondale: fondaleFilm("ep02", "s17"),
    peso: true,
    inerzia: true,
    cielo: 3,
    tagli: [{ fino: 3.2, fuoco: "figure", primoPiano: false }, { fino: 7.35, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false, sfuma: 0.8 }],
    camera(i) {
      const c = centro(FERMA);
      return respiro(perTaglio(i, [{ da: [c.brenta.x + 30, c.brenta.y - 310, 2.1], a: [c.brenta.x + 30, c.brenta.y - 315, 2.3] }, { da: [c.zara.x - 120, c.zara.y - 310, 1.9], a: [c.zara.x - 240, c.zara.y - 300, 1.6], morbida: true }, { da: [FERMA - 40, 960, 0.72], a: [FERMA - 40, 890, 0.61] }]), i.mondo);
    },
    luce: (i) => luceLago(i, "s17"),
    meteo: () => ({ vento: 0.05, nebbia: 0.25, luccichii: 0.2 }),
    attori(i) {
      const b = barca(i);
      const Z = zaraSta(i, [2.6, 6.6, 9.4]);
      // «via»: le orecchie giù, gli occhi di qua; poi di là; e di là c'è acqua
      const via = quando(i, "dire via");
      const di = rampa(i.t, via - 0.1, via + 0.35);
      const la = rampa(i.t, via + 1.2, via + 1.75);
      const torna = rampa(i.t, 8.2, 9.2);
      const giu = di * (1 - 0.5 * torna);
      return equipaggio(b, {
        rocco: roccoFermo(i, [5.1]),
        brenta: { ...brentaSta(i, [0.3, 5, 9.9]), yaw: 0.6, testaYaw: 0.75, testaPitch: 0.04, gx: 0.35, sorriso: 0.15, pup: 0.55 },
        zara: { ...Z, yaw: -0.3, testaYaw: lerp(lerp(lerp(-0.75, 0.85, di), -0.95, la), -0.6, torna), testaPitch: 0.02, gx: lerp(lerp(lerp(-0.4, 0.8, di), -0.8, la), -0.3, torna), gy: 0, orecchie: [Z.orecchie[0] + 0.6 * giu, Z.orecchie[1] + 0.6 * giu], sorpresa: 0.25 * giu, schiaccia: 0.12 * giu, sorriso: -0.25 * giu, pup: 0.46 - 0.08 * giu },
      });
    },
    cose: (i) => [barca(i).dietro, barca(i).davanti],
  },
  {
    gesti: [
      { chi: "zara", gesto: "allerta", su: "Cosa portate", dopo: 0.5 },
      { chi: "zara", gesto: "esita", su: "Ma via", dopo: 0.2 },
    ],
  },
), { senza: ["barca"] });
