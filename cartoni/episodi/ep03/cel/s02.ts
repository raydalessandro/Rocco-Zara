// s02 · Una lince giovane (p.1): ferma sul masso più alto, e il posto le gira intorno. Poi lei, dal basso.
import { ALTO, MASSI } from "../../../cel/luoghi/rivalba";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { batti } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { balza, cervara, lince, soloSotto } from "./comune";

function attori(i: Istante): Attore[] {
  const lei = cervara(i, ALTO.x, ALTO.y, { yaw: -0.35, testaYaw: -0.3, testaPitch: -0.1, gx: -0.1, gy: -0.1, orecchie: [0, 0], chiuso: batti(i.t, [2.4, 8.3]) });
  if (i.taglio.n) return [lei];
  // una passa dietro di lei, di sasso in sasso: lei no
  const s = balza(i.t, [MASSI[6], MASSI[5], MASSI[4]], 0.7, 0.56, 0.7, 60, -1.15);
  return [lince(i, 11, MASSI[1].x, MASSI[1].y, { yaw: 0.8, testaYaw: 1 }), lince(i, 5, MASSI[0].x, MASSI[0].y, { yaw: 0.6, testaYaw: 0.4 }), lince(i, 8, s.x, s.y, s.posa, { appoggia: s.appoggia }), lei];
}
export const regia: Regia = popola(recita(
  {
    luogo: "rivalba",
    fondale: fondaleFilm("ep03", "s02"),
    cielo: 4,
    mondoDa: 42,
    tagli: [{ fino: 5, primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [3180, 900, 0.62], a: [3180, 840, 0.8], morbida: true }, { da: [3170, 640, 1.42], a: [3170, 620, 1.56], morbida: true }]), i.mondo),
    luce: (i) => soloSotto(luceFilm("ep03", "s02", i.t / i.durata)),
    peso: true,
    terreno: true,
    meteo: () => ({ vento: 0.25, nebbia: 0.25, luccichii: 0.5 }),
    attori,
  },
));
