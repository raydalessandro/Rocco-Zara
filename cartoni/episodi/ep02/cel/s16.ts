// s16 · Il silenzio (p.10): i remi salgono in barca, i cerchi si spengono, e la barca sta ferma in mezzo a tutto.
import { ACQUA } from "../../../cel/luoghi/vespro_largo";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { mescolaLuce } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm } from "../../../film/colori";
import { ANDATURA, FERMA, VOGATA, brentaSta, centro, equipaggio, inBarca, luceLago, quando, roccoFermo, zaraSta } from "./vespro";

/** Rema fino a «tirò i remi»; poi la barca scivola ancora un poco, e si ferma. */
const tira = (i: Istante) => quando(i, "tirò i remi") - 0.2;
function barca(i: Istante) {
  const K = tira(i);
  const u = Math.max(0, i.t - K);
  const scivola = ANDATURA * 1.8;
  const x = FERMA - scivola + (i.t < K ? ANDATURA * (i.t - K) : scivola * (1 - Math.exp(-u / 1.8)));
  return inBarca(i, { x, y: i.taglio.n ? ACQUA - 90 : ACQUA, scala: i.taglio.n ? 0.5 : 1, fase: Math.min(i.t, K) / VOGATA + (1 - ((K / VOGATA) % 1)), fermo: rampa(i.t, K, K + 1.7), onda: lerp(1, 0.35, rampa(u, 0, 4)) });
}

export const regia: Regia = recita(
  {
    luogo: "vespro_largo",
    peso: true,
    inerzia: true,
    cielo: 3,
    tagli: [{ fino: 6.3, fondale: fondaleFilm("ep02", "s15"), primoPiano: false }, { fino: 99, fondale: fondaleFilm("ep02", "s16"), primoPiano: false, sfuma: 1.2 }],
    camera(i) {
      const c = centro(FERMA);
      return respiro(perTaglio(i, [{ da: [c.brenta.x + 330, ACQUA - 300, 0.8], a: [c.brenta.x + 330, ACQUA - 300, 0.87], morbida: true }, { da: [FERMA - 30, 1010, 0.9], a: [FERMA - 60, 895, 0.61], morbida: true }]), i.mondo);
    },
    // il colore se ne va coi remi, non con lo stacco
    luce: (i) => mescolaLuce(luceLago(i, "s15"), luceLago(i, "s16"), rampa(i.t, tira(i), tira(i) + 3)),
    // il vento si ferma e l'acqua si fa specchio
    meteo: (i) => ({ vento: i.taglio.n ? 0.05 : 0.15, nebbia: 0.25, luccichii: lerp(0.5, 0.2, rampa(i.t, 4, 9)) }),
    attori(i) {
      const b = barca(i);
      const K = tira(i);
      const smette = rampa(i.t, K + 0.8, K + 1.8);
      const B = brentaSta(i, [2.2, 8.8, 12.1]);
      const Z = zaraSta(i, [1.7, 7.9, 11.2]);
      const sente = rampa(i.t, K + 0.5, K + 1.1);
      return equipaggio(b, {
        rocco: roccoFermo(i, [3.1, 10.4]),
        brenta: { ...B, ...b.voga(), yaw: lerp(b.yaw, 0.8, smette), testaYaw: lerp(1, 0.85, smette), testaPitch: 0.04, gx: 0.3, sorriso: 0.35 - 0.25 * smette },
        zara: { ...Z, yaw: 0.6, testaYaw: lerp(0.8, -0.6, sente), testaPitch: -0.02, gx: lerp(0.4, -0.4, sente), gy: 0, orecchie: [Z.orecchie[0], Z.orecchie[1]] },
      });
    },
    cose: (i) => [barca(i).dietro, barca(i).davanti],
  },
  {
    gesti: [
      { chi: "zara", gesto: "allerta", su: "Il silenzio", dopo: 0.2, forza: 0.7 },
    ],
  },
);
