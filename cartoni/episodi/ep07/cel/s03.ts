// s03 · Il dritto scivola (p.2): due pietre storte agganciate. Poi il vuoto, con la stessa grandezza e nello stesso posto
// del quadro; davanti, chi l'argine lo cura da sempre prova a capire.
import { AGGANCIO, VUOTO } from "../../../cel/luoghi/argine_chiave";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, sta } from "./comune";

function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) return [];
  const u = da(i, "le aveva girate", 0, 0.9);
  return [
    sta(i, "capocava", 1, 2230, 1410, { yaw: 0.75, testaYaw: 0.7 - 0.5 * u, testaPitch: -0.38 + 0.3 * u, gx: 0.4, gy: -0.6 + 0.4 * u, sorriso: -0.25, triste: 0.5 }, { scala: 1.5 }),
    sta(i, "riccio", 2, 3080, 1430, { capo: 1, yaw: -0.8, testaYaw: -0.75 + 0.2 * u, testaPitch: -0.42, gx: -0.4, gy: -0.6, sorriso: -0.3 }, { scala: 1.5 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s03"),
    luogo: "argine_chiave",
    mondoDa: 40,
    tagli: [{ fino: 9.76, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [AGGANCIO.x, AGGANCIO.y, 0.92], a: [AGGANCIO.x, AGGANCIO.y, 1.02], morbida: true },
          { da: [VUOTO.x - 60, VUOTO.y + 10, 0.86], a: [VUOTO.x - 60, VUOTO.y + 20, 0.9], morbida: true },
        ]),
        i.mondo,
      ),
    meteo: () => ({ vento: 0.15, nebbia: 0.15 }),
    attori,
  },
  { gesti: [{ chi: "capocava", gesto: "malinconia", su: "le aveva girate", dopo: 0.5 }] },
), { quanto: 0.2 });
