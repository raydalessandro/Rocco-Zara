// s14 · Succede ai migliori (p.9): Brénta di spalle, che non si volta. Un colpo di remo, una frase.
import { ACQUA } from "../../../cel/luoghi/vespro_largo";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { ANDATURA, att, brentaSta, centro, equipaggio, frase, inBarca, luceLago, roccoFermo, zaraSta } from "./vespro";

const X = 2300;
const spalle = (i: Istante) => inBarca(i, { x: X + 12 * i.t, y: ACQUA, yaw: 2.6 });
const fianco = (i: Istante) => inBarca(i, { x: X + ANDATURA * i.t, y: ACQUA });
const diSpalle = (i: Istante) => i.taglio.n === 0;

export const regia: Regia = popola(recita(
  {
    luogo: "vespro_largo",
    fondale: fondaleFilm("ep02", "s14"),
    peso: true,
    inerzia: true,
    cielo: 3,
    tagli: [{ fino: 5.85, primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera(i) {
      const p = spalle(i).poppa;
      const c = centro(X + ANDATURA * i.t);
      return respiro(perTaglio(i, [{ da: [p.x + 110, ACQUA - 330, 1.0], a: [p.x + 90, ACQUA - 330, 1.22] }, { da: [c.zara.x - 235, ACQUA - 305, 1.6], a: [c.zara.x - 235, ACQUA - 310, 1.72] }]), i.mondo);
    },
    luce: (i) => luceLago(i, "s14"),
    meteo: () => ({ vento: 0.15, nebbia: 0.25, luccichii: 0.5 }),
    attori(i) {
      const B = brentaSta(i, [2.6, 6.2, 9.2]);
      const Z = zaraSta(i, [1.6, 5.6, 8.9]);
      if (diSpalle(i)) {
        const b = spalle(i);
        const parla = i.bocca("brenta");
        return [
          att("rocco", b.posto(-0.02, -50, 0), { ...roccoFermo(i, [4.4]), yaw: 2.6, testaYaw: 2.7 }, { appoggia: false }),
          att("zara", b.posto(-0.2, 60, 0), { ...Z, yaw: 2.5, testaYaw: 2.4, testaPitch: 0 }, { appoggia: false }),
          att("brenta", b.poppa, { ...B, ...b.voga(), yaw: b.yaw, testaYaw: b.yaw - 0.35, testaPitch: -0.05 + 0.03 * parla, orecchie: [B.orecchie[0] + 0.06 * parla, B.orecchie[1] + 0.06 * parla] }),
        ];
      }
      // «Lui ha creduto a quella sbagliata.»: Zara guarda l'acqua di qua, poi lei; e sorride
      const b = fianco(i);
      const giu = rampa(i.t, 6.0, 6.5) * (1 - rampa(i.t, 7.4, 8));
      const ride = rampa(i.t, frase(i, "quella sbagliata").a - 0.3, frase(i, "quella sbagliata").a + 0.3);
      return equipaggio(b, {
        rocco: roccoFermo(i, [7.6]),
        brenta: { ...B, ...b.voga(), yaw: b.yaw, testaYaw: 1.0, testaPitch: -0.04, gx: 0.3 },
        zara: { ...Z, yaw: 0.35, testaYaw: lerp(-0.75, 0.25, giu), testaPitch: 0.3 * giu - 0.04, gx: lerp(-0.4, 0.1, giu), gy: 0.6 * giu, sorriso: 0.15 + 0.55 * ride, felice: 0.3 * ride },
      });
    },
    cose(i) {
      const b = diSpalle(i) ? spalle(i) : fianco(i);
      return [b.dietro, b.davanti];
    },
  },
  {
    gesti: [
      { chi: "zara", gesto: "dubbio", su: "vera due volte", dopo: 0.6 },
      { chi: "zara", gesto: "capisce", su: "quella sbagliata", dopo: 0.6 },
    ],
  },
));
