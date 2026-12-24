// s21 · Senza appigli (p.18): il falco gira e non cala. Due occhi tra le canne. Zara si sistema nell'ombra lunga di Rocco.
import { inTondo } from "../../../cel/cast/artiglio/posa";
import { TERRA } from "../../../cel/luoghi/gran_fiume";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { alPasso, artiglio, rocco, va, zara } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s21");
const OCCHI = T.fine("non ha appigli") - 0.3;
const LEI = T.quando("Zara si sistemò") - 0.3;
const R = 3560;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  if (n === 0) {
    const g = inTondo(0.1 + t / 6.5, 520);
    return [artiglio(i, 3300 + g.x, lerp(560, 480, i.taglio.u) + g.y, { ...g.posa, bocca: i.bocca("artiglio") }, { appoggia: false, scala: 0.8 })];
  }
  if (n === 1) return [{ chi: "ratto", x: 1700, y: 1330, posa: { conta: 1, chiuso: rampa(t, LEI - 0.45, LEI - 0.05) } as Attore["posa"], scala: 0.95, appoggia: false }];
  const z = va(t, LEI - 0.3, 3.2, 430);
  const giu = rampa(t, LEI + 2.7, LEI + 3.9);
  return [
    rocco(i, R, TERRA + 30, { yaw: -0.95, testaYaw: lerp(-0.85, -0.7, giu), testaPitch: lerp(0.08, 0.26, giu), gx: -0.3 * giu, gy: 0.4 * giu, sorriso: 0.2 * giu, orecchie: [0.1, 0.1] }),
    zara(i, 2440 + z.d, TERRA + 110, { ...alPasso(z, 1.2), inPiedi: 1 - giu, yaw: 1.2, testaYaw: lerp(1.1, 0.95, giu), testaPitch: lerp(-0.05, -0.1, giu), orecchie: [0.1, 0.1], sorriso: 0.2 * giu, coda: 0 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "gran_fiume",
    fondale: fondaleFilm("ep12", "s21"),
    cielo: 5,
    mondoDa: 1222,
    peso: true,
    terreno: true,
    tagli: [{ fino: OCCHI, primoPiano: false }, { fino: LEI, primoPiano: false }, { fino: 99, primoPiano: false, sfuma: 0.8 }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [3300, 870, 0.64], a: [3300, 870, 0.64] },
      { da: [1700, 1200, 1.7], a: [1700, 1200, 1.7] },
      { da: [3060, 960, 0.78], a: [3100, 970, 0.86], morbida: true },
    ]), i.mondo),
    // al tramonto l'ombra di Rocco è lunga, e arriva fino a lei
    luce: (i) => {
      const L = luceFilm("ep12", "s21", i.t / i.durata);
      return { ...L, alone: { ...L.alone, forza: L.alone.forza * (i.taglio.n === 2 ? 0.45 : 1) }, portata: { lunga: 2, forza: 0.6, morbida: 0.4 } };
    },
    meteo: () => ({ vento: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "sollievo", su: "dagli occhi in alto", dopo: 0.3 }] },
));
