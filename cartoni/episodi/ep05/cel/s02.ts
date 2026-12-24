// s02 · Forterocca (p.1): la valle si apre. I due piccoli, di spalle; le conche prendono tutto. Poi la gente che grida corto.
import { FALCATA_GIURATO } from "../../../cel/cast/giurato";
import { FALCATA_RICCIO } from "../../../cel/cast/riccio";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { aPasso, alla, gracchi, muto, riccio, rocco, va, zara } from "./comune";

const STACCO = 9.5;
/** Chi va e viene davanti alle mura, piccolo. */
function gente(i: Istante): Attore[] {
  const { t } = i;
  const a = va(t, -2, 26, 1500);
  const b = va(t, -1, 26, 1200);
  const voce = (d: number) => 0.7 * Math.max(0, Math.sin(t * 7 + d)) * rampa(t, alla(i, "parlava forte") - 0.4, alla(i, "parlava forte") + 0.2);
  return [
    muto(i, 1500 + a.d, 1296, { ...aPasso(a, 1.2, FALCATA_GIURATO), seme: 1 }, { scala: 0.62 }),
    muto(i, 3500, 1290, { seme: 2, yaw: 0.7, bocca: voce(0), testaPitch: -0.1 }, { scala: 0.62 }),
    muto(i, 3800, 1296, { seme: 4, yaw: -0.8, bocca: voce(3), testaPitch: -0.12 }, { scala: 0.6 }),
    riccio(i, 3300 - b.d, 1310, { ...aPasso(b, -1.2, FALCATA_RICCIO), ritta: 0, seme: 2, corda: 1 }, { scala: 0.75 }),
  ];
}
function attori(i: Istante): Attore[] {
  const alza = rampa(i.t, 2.6, 4.4);
  if (i.taglio.n === 1) return gente(i);
  return [
    ...gracchi(i, 2560, 330, 4, 620, 0.55),
    ...gente(i),
    zara(i, 2220, 1500, { yaw: 2.75, testaYaw: 2.6, testaPitch: -0.1 - 0.12 * alza, coda: 0.2 }, { scala: 0.8 }),
    rocco(i, 2700, 1520, { yaw: -2.7, testaYaw: -2.75, testaPitch: 0.1 - 0.16 * alza }, { scala: 0.8 }),
  ];
}
export const regia: Regia = popola(recita({
  luogo: "forterocca",
  fondale: "giorno",
  cielo: 5,
  mondoDa: 90,
  peso: true,
  terreno: true,
  tagli: [{ fino: STACCO, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [2520, 960, 0.92], a: [2560, 880, 0.64], morbida: true }, { da: [3560, 1120, 1.5], a: [3620, 1120, 1.56] }]), i.mondo),
  luce: (i) => luceFilm("ep05", "s02", i.t / i.durata),
  meteo: (i) => ({ vento: 0.3, nebbia: 0.45 * (1 - rampa(i.t, 0, 6)) }),
  attori,
}));
