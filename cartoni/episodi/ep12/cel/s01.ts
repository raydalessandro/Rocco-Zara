// s01 · Uno (p.1): dal nero, il vento. Due rocce, un taglio, e nel taglio una macchia grigia che non si muove. Rocco conta quel che c'è da contare.
import { TAGLIO } from "../../../cel/luoghi/valico";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { lui, rocco } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s01");
const LONTANO = T.quando("Rocco lo guardò") - 0.5;
const UNO = T.quando("Uno") - 0.35;

function attori(i: Istante): Attore[] {
  const n = i.taglio.n;
  const la = lui(i, TAGLIO.x, TAGLIO.y - 50, { yaw: -0.25, testaYaw: -0.3, testaPitch: 0.05 }, { scala: n === 2 ? 0.8 : 0.6 });
  if (n !== 1) return [la];
  return [la, rocco(i, 4560, 1560, { yaw: 2.35, testaYaw: 2.2, testaPitch: 0.02 + 0.05 * rampa(i.t, LONTANO + 1, LONTANO + 2), orecchie: [0.1, 0.1] }, { scala: 0.72 })];
}
export const regia: Regia = popola(recita(
  {
    luogo: "valico",
    fondale: fondaleFilm("ep12", "s01"),
    cielo: 2,
    mondoDa: 800,
    peso: true,
    terreno: true,
    tagli: [{ fino: LONTANO, primoPiano: false }, { fino: UNO, primoPiano: false, sfuma: 1.2 }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [5480, 900, 0.64], a: [5560, 900, 0.7], morbida: true },
      { da: [5200, 900, 0.64], a: [5200, 900, 0.64] },
      { da: [TAGLIO.x, 1000, 1.25], a: [TAGLIO.x, 1000, 1.25] },
    ]), i.mondo),
    luce: (i) => luceFilm("ep12", "s01", i.t / i.durata),
    meteo: () => ({ vento: 0.35 }),
    velo: (i) => ({ colore: "#0c1018", forza: 1 - rampa(i.t, 0.1, 2.4) }),
    attori,
  },
  { vita: { mastino: 0.2, rocco: 0.5 } },
), { quanto: 0.6 });
