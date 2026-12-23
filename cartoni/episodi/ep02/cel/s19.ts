// s19 · Lei (p.12): gli occhi di Brénta sulla corda, a lungo. Poi salgono, e trovano quelli di Zara.
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm } from "../../../film/colori";
import { FERMA, brentaSta, centro, equipaggio, inMezzo, luceLago, quando, roccoFermo, zaraSta } from "./vespro";

export const regia: Regia = recita(
  {
    luogo: "vespro_largo",
    fondale: fondaleFilm("ep02", "s19"),
    peso: true,
    inerzia: true,
    cielo: 3,
    tagli: [{ fino: 6.35, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera(i) {
      const c = centro(FERMA);
      return respiro(perTaglio(i, [{ da: [c.brenta.x + 60, c.brenta.y - 310, 1.9], a: [c.brenta.x + 180, c.brenta.y - 315, 2.08], morbida: true }, { da: [c.zara.x - 110, c.zara.y - 330, 2.0], a: [c.zara.x - 60, c.zara.y - 340, 2.35] }]), i.mondo);
    },
    luce: (i) => luceLago(i, "s19"),
    meteo: () => ({ vento: 0.05, nebbia: 0.25, luccichii: 0.2 }),
    attori(i) {
      const b = inMezzo(i);
      const guarda = quando(i, "Poi guardò") - 0.1;
      const su = rampa(i.t, guarda, guarda + 0.9);
      const B = brentaSta(i, [2.9, 9.6]);
      const Z = zaraSta(i, [6.9]);
      // il petto che si allenta, quando arriva «lei»
      const lei = rampa(i.t, quando(i, "la taglia") + 0.7, quando(i, "la taglia") + 1.7);
      return equipaggio(b, {
        rocco: roccoFermo(i, [4]),
        brenta: { ...B, yaw: 0.55, testaYaw: lerp(0.4, 0.62, su), testaPitch: lerp(0.36, 0, su), gx: lerp(0.1, 0.4, su), gy: lerp(0.75, 0, su), chiuso: Math.max(B.chiuso, 0.2 * (1 - su)), sorriso: lerp(0, 0.25, su), pup: lerp(0.42, 0.6, su) },
        zara: { ...Z, yaw: -0.45, testaYaw: -0.6, testaPitch: 0, gx: -0.4, gy: 0, posato: 1, involto: 0, orecchie: [Z.orecchie[0] + 0.35 * (1 - lei), Z.orecchie[1] + 0.35 * (1 - lei)], pup: 0.48 + 0.14 * lei, sorriso: 0.1 * lei, chiuso: Math.max(Z.chiuso, 0) },
      });
    },
    cose: (i) => [inMezzo(i).dietro, inMezzo(i).davanti],
  },
  {
    gesti: [
      { chi: "zara", gesto: "imbarazzo", su: "guardò Zara", dopo: 0.4, forza: 0.8 },
      { chi: "brenta", gesto: "tenerezza", su: "lei.", dopo: 0.1 },
    ],
  },
);
