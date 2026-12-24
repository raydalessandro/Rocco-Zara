// s15 · Io remo (p.10): Rocco parla senza muovere altro che la bocca; Brénta rema senza guardare i remi.
import { ACQUA } from "../../../cel/luoghi/vespro_largo";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { ANDATURA, brentaSta, centro, equipaggio, frase, inBarca, luceLago, roccoFermo, zaraSta } from "./vespro";

const X = 1900;
const xBarca = (i: Istante) => X + ANDATURA * i.t;

export const regia: Regia = popola(recita(
  {
    luogo: "vespro_largo",
    fondale: fondaleFilm("ep02", "s15"),
    peso: true,
    inerzia: true,
    cielo: 3,
    tagli: [{ fino: 3.35, fuoco: "figure", primoPiano: false }, { fino: 5.7, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera(i) {
      const c = centro(xBarca(i));
      return respiro(perTaglio(i, [{ da: [c.rocco.x - 20, ACQUA - 430, 1.4], a: [c.rocco.x - 20, ACQUA - 440, 1.5] }, { da: [c.brenta.x + 60, c.brenta.y - 300, 1.75], a: [c.brenta.x + 60, c.brenta.y - 300, 1.85] }, { da: [c.x, 950, 0.86], a: [c.x + 60, 920, 0.72], morbida: true }]), i.mondo);
    },
    luce: (i) => luceLago(i, "s15"),
    meteo: () => ({ vento: 0.15, nebbia: 0.25, luccichii: 0.5 }),
    attori(i) {
      const b = inBarca(i, { x: xBarca(i), y: ACQUA });
      const chiede = frase(i, "È lontano");
      // gli occhi vanno indietro, verso di lei; la testa no
      const occhi = rampa(i.t, chiede.da - 0.5, chiede.da - 0.3);
      const B = brentaSta(i, [2.9, 5.6, 8.6]);
      return equipaggio(b, {
        rocco: { ...roccoFermo(i, [2.9, 7.7]), gx: 0.1 - 0.85 * occhi },
        brenta: { ...B, ...b.voga(), yaw: b.yaw, testaYaw: 0.75, testaPitch: -0.08, gx: 0.3 },
        zara: { ...zaraSta(i, [1.8, 6.6]), yaw: 0.5, testaYaw: -0.4 + 0.9 * (rampa(i.t, 0.4, 1) - rampa(i.t, 3.4, 4)), testaPitch: -0.12, sorriso: 0.15 },
      });
    },
    cose(i) {
      const b = inBarca(i, { x: xBarca(i), y: ACQUA });
      return [b.dietro, b.davanti];
    },
  },
  {
    gesti: [
      { chi: "rocco", gesto: "dubbio", su: "Quanto basta", dopo: 0.7, forza: 0.8 },
    ],
  },
));
