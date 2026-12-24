// s18 · Acqua (p.16): la neve finisce, comincia l'erba secca. I due nasi si alzano insieme. L'acqua non si vede ancora.
import { cammina } from "../../../cel/cast/rocco/moto";
import { luogo } from "../../../cel/luoghi/piana";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { alPasso, rocco, va, zara } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s18");
const NASI = T.quando("Acqua larga") - 0.8;
const suolo = (x: number) => luogo.terra!(x);
const [ZX, RX] = [1500, 2120];
const CAMMINO = { da: -1.6, durata: NASI + 1.9, passi: 8, yaw: 1.25 };

function attori(i: Istante): Attore[] {
  const { t } = i;
  const c = cammina(t, CAMMINO);
  const strada = cammina(99, CAMMINO).dx;
  const z = va(t, CAMMINO.da, CAMMINO.durata, strada);
  const su = rampa(t, NASI, NASI + 0.9);
  const x = RX - strada + c.dx + 340;
  const xz = ZX - strada + z.d + 340;
  return [
    rocco(i, x, suolo(x) + 40 + c.dy, { ...c.posa, testaYaw: 1.12, testaPitch: lerp(0.24, -0.16, su) + (c.posa.testaPitch ?? 0), collo: lerp(12, -10, su), sorriso: 0.1 + 0.15 * su, pena: 0.1, orecchie: [lerp(0.2, 0, su), lerp(0.2, 0, su)] }, { scala: c.scala }),
    zara(i, xz, suolo(xz) + 90, { ...alPasso(z, 1.2), testaYaw: 1.15, testaPitch: lerp(0, -0.24, su), orecchie: [0, 0], sorriso: 0.15 * su, coda: 0.15 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "piana",
    fondale: fondaleFilm("ep12", "s18"),
    cielo: 6,
    mondoDa: 1160,
    peso: true,
    terreno: true,
    tagli: [{ fino: NASI - 0.2, primoPiano: false }, { fino: 99, primoPiano: false, sfuma: 0.8 }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [2300, 900, 0.62], a: [2500, 920, 0.62], morbida: true },
      { da: [2540, 960, 0.86], a: [2600, 960, 0.86], morbida: true },
    ]), i.mondo),
    luce: (i) => luceFilm("ep12", "s18", i.t / i.durata),
    meteo: (i) => ({ vento: i.taglio.n ? 0.4 : 0.25 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "annusa", su: "Acqua larga", dopo: 0.4 }, { chi: "rocco", gesto: "annusa", su: "Acqua larga", dopo: 0.5 }] },
), { quanto: 0.6 });
