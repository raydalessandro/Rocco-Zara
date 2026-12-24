// s22 · Il fiume parla (p.19): Rocco sdraiato come una riva, Zara nella sua curva: un disegno solo. Gli occhi di lui si chiudono.
import { POSE } from "../../../cel/cast/rocco/moto";
import { TERRA } from "../../../cel/luoghi/gran_fiume";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { rocco, zara } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s22");
const CHIUDE = T.quando("Rocco chiuse") - 0.2;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const giu = rampa(t, CHIUDE, CHIUDE + 1.8);
  return [
    rocco(i, 3560, TERRA + 60, { ...POSE.sdraiato, testaPitch: lerp(0.2, 0.36, giu), collo: lerp(40, 70, giu), chiuso: lerp(0.12, 1, giu), sorriso: 0.25, fiato: 0, resp: 1.1 * Math.sin(t * 1.3) }),
    zara(i, 3390, TERRA + 125, { dorme: 1, yaw: -0.8, testaYaw: -0.7, coda: 0, gonfia: 0, resp: Math.sin(t * 1.5 + 1) }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "gran_fiume",
    fondale: fondaleFilm("ep12", "s22"),
    cielo: 5,
    mondoDa: 1240,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    // ci si allontana appena
    camera: (i) => respiro(camTra([3380, 1090, 0.98], [3340, 1000, 0.78], i.t / i.durata, true), i.mondo),
    luce: (i) => luceFilm("ep12", "s22", i.t / i.durata),
    meteo: () => ({ vento: 0.1 }),
    attori,
  },
  { vita: 0.2 },
), { quanto: 0.4 });
