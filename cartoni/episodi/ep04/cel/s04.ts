// s04 · Dall'alto (p.2): tutto insieme, il lago gonfio, le tane, le corse piccole sulle passerelle.
import { passoLince } from "../../../cel/cast/lince/posa";
import { camTra, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { rampa } from "../../../cel/motore/numeri";
import { type Attore, NOTTE, scena } from "./comune";

const { durata } = scena("s04");
/** [da dove, quota della passerella, velocità, il manto] */
const CORSE = [[760, 888, 62, 2], [980, 888, 58, 4], [1190, 888, 62, 6], [3560, 888, -60, 3], [3370, 888, -58, 5]] as const;

export const regia: Regia = {
  luogo: "rivalba_alto",
  fondale: "notteTempesta",
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(camTra([2300, 880, 0.62], [2230, 930, 0.86], i.taglio.u, true), i.mondo),
  luce: () => NOTTE,
  meteo: (i) => ({ vento: 0.45, piena: 0.35 + 0.35 * rampa(i.t, 0, durata) }),
  attori: (i): Attore[] =>
    CORSE.map(([x, y, v, seme]) => ({ chi: "lince", x: x + v * i.t, y, scala: 0.15, bordo: 0.4, posa: { inPiedi: 1, corsa: 1, seme, yaw: 1.2 * Math.sign(v), testaYaw: 1.1 * Math.sign(v), passo: passoLince((Math.abs(v) * i.t) / 0.15, 1) + seme } })),
};
