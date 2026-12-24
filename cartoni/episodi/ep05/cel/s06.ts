// s06 · L'orso alla porta (p.3): il doppio passo, poi lui, alto, dal basso di Zara. Gli occhi gli cadono sull'involto e ci restano.
import { doppioPasso } from "../../../cel/cast/orso/posa";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { alla, detta, orso, rocco, testa, quadro, zara } from "./comune";

const ORSO = { x: 1540, y: 1310 };
const Z = { x: 2440, y: 1340 };
const R = { x: 3260, y: 1330 };
const ARRIVA = 2.4;
const Q = [
  { da: [2390, 900, 0.68], a: [2390, 905, 0.7] },
  quadro("orgoglio", [testa("orso", ORSO.x, ORSO.y, { dx: 40 })], { testa: 0.36, davanti: 0.46, su: 0.4 }),
  quadro("intesa", [testa("zara", Z.x, Z.y), testa("rocco", R.x, R.y)], { stringe: 1.05 }),
  { da: [2390, 900, 0.7], a: [2390, 900, 0.7] },
] as never;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const p = doppioPasso(Math.max(0, Math.min(t, ARRIVA)));
  const strada = p.strada - 379;
  const siede = rampa(t, ARRIVA + 0.1, ARRIVA + 1);
  const involto = rampa(t, alla(i, "Chi vuole restare") - 0.2, alla(i, "Chi vuole restare") + 0.4);
  const fine = rampa(t, detta(i, "Chi dà").da - 0.2, detta(i, "Chi dà").da + 0.4);
  return [
    orso(i, ORSO.x + strada, ORSO.y, {
      yaw: lerp(1.25, 0.6, siede), testaYaw: lerp(1.1, 0.75, siede), ritta: siede, passo: p.passo, ampiezza: 1 - siede,
      testaPitch: 0.12 + 0.12 * involto - 0.06 * fine, gx: 0.6, gy: lerp(0.25, 0.75, involto), sorriso: -0.15,
    }),
    zara(i, Z.x, Z.y, { yaw: -0.6, testaYaw: -0.75, testaPitch: lerp(-0.2, -0.1, involto), gx: -0.5, gy: lerp(-0.5, 0.1, involto * (1 - fine)), orecchie: [0.15 * involto, 0.15 * involto], pup: 0.46 }),
    rocco(i, R.x, R.y, { testaYaw: -0.85, testaPitch: 0.16, gx: -0.5, sorriso: 0, pena: 0.25 * fine }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "forterocca_dentro",
    fondale: "giorno",
    cielo: 2,
    mondoDa: 210,
    peso: true,
    terreno: true,
    tagli: [{ fino: 3.8, primoPiano: false }, { fino: 6.4, fuoco: "figure", primoPiano: false }, { fino: 8.8, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, Q), i.mondo),
    luce: (i) => luceFilm("ep05", "s06", i.t / i.durata),
    meteo: () => ({ vento: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "allerta", su: "Forestieri", dopo: 0.4 }, { chi: "rocco", gesto: "esita", su: "Chi dà", dopo: 0.6 }, { chi: "orso", gesto: "dubbio", su: "vuole restare", forza: 0.6 }] },
), { quanto: 0.6 });
