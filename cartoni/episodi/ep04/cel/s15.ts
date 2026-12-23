// s15 · Le staffette (p.12): di masso in masso, un piccolo, un altro, la cesta coi musi dei topi d'acqua.
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { type Attore, NOTTE, portatrice, quando, scena } from "./comune";

const { b } = scena("s15");
const UN_ALTRO = quando(b[0], "Un piccolo");
const CESTA = quando(b[0], "poi una nidiata") - 0.2;
/** Un masso (circa 500) ogni due secondi e mezzo: svelte, senza correre. */
const V = 205;
const FILA = [
  { x0: 1980, seme: 2, porta: "cucciolo" },
  { x0: 1490, seme: 4, porta: "cucciolo" },
  { x0: 640, seme: 6, porta: "cesta" },
  { x0: 130, seme: 3, porta: "cucciolo" },
] as const;
const dove = (k: number, t: number) => FILA[k].x0 + V * t;

export const regia: Regia = {
  luogo: "rivalba",
  fondale: "notteTempesta",
  cielo: 5,
  tagli: [{ fino: UN_ALTRO, primoPiano: false }, { fino: CESTA, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    respiro(
      i.taglio.n === 0
        ? perTaglio(i, [{ da: [1950, 950, 0.78], a: [2150, 950, 0.82], morbida: true }])
        : i.taglio.n === 1
          ? { x: dove(1, i.t) + 120, y: 960, z: 1.08 }
          : { x: dove(2, i.t) + 70, y: 930, z: 1.02 + 0.12 * i.taglio.u },
      i.mondo,
    ),
  luce: () => NOTTE,
  meteo: () => ({ vento: 0.4, piena: 0.95 }),
  attori(i): Attore[] {
    return FILA.map((f, k) => portatrice(i, dove(k, i.t), f.x0, { seme: f.seme, porta: f.porta }));
  },
};
