// s17 · Le Coppelle (p.13): le conche una dopo l'altra, ognuna con la sua luna. In fondo, una sagoma seduta.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { cervara } from "./comune";

/**
 * La notte alle Coppelle (s17-s23a) ha due sguardi: di spalle, davanti alla pietra grande (Zara a sinistra,
 * Cervara a destra), e di faccia, da dietro la pietra (e allora i posti si scambiano).
 */
export const SPALLE = { y: 1490, zara: 2010, lei: 2400 };
export const FACCIA = { y: 1232, zara: 2440, lei: 2060 };
const attori = (i: Istante): Attore[] => [cervara(i, SPALLE.lei, SPALLE.y, { yaw: 2.85, testaYaw: 2.75, male: 1, testaPitch: 0.15, ciuffi: [1, 0] })];
export const regia: Regia = popola(recita(
  {
    luogo: "coppelle",
    fondale: fondaleFilm("ep03", "s17"),
    mondoDa: 600,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => {
      // rasente alle conche; poi ci si alza, e c'è qualcuno
      const su = rampa(i.t, i.battute[1].da - 2.2, i.battute[1].da + 1.6);
      const k = rampa(i.t, 0.5, i.battute[1].da - 1.2);
      const [x, y, z] = [lerp(1080, 1760, k), lerp(1235, 1290, k), 2.3];
      return respiro(camTra([x, y, z], [2260, 1130, lerp(0.92, 1, i.t / i.durata)], su, true), i.mondo);
    },
    luce: (i) => luceFilm("ep03", "s17", i.t / i.durata),
    peso: true,
    terreno: true,
    meteo: () => ({ vento: 0.1, nebbia: 0.2 }),
    attori,
  },
), { quanto: 0.5 });
