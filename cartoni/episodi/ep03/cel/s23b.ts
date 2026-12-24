// s23b · Una tigre, come la sera (p.15): i Massi sotto la luna, e Zara che li passa tutti. Non si sente niente.
import { MASSI, PIANO } from "../../../cel/luoghi/rivalba";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { balza, soloSotto, zara } from "./comune";

const STRADA = [{ x: 1180, y: PIANO }, ...MASSI, { x: 5040, y: PIANO }];
const salto = (i: Istante) => balza(i.t, STRADA, -0.9, 0.68, 0.54, 52, 1.25);
function attori(i: Istante): Attore[] {
  const s = salto(i);
  return [zara(i, s.x, s.y, { ...s.posa, testaYaw: 1.15, pup: 0.62, involto: 0 }, { appoggia: s.appoggia })];
}
export const regia: Regia = popola(recita(
  {
    luogo: "rivalba",
    fondale: fondaleFilm("ep03", "s23b"),
    mondoDa: 725,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra([2450, 930, 0.66], [4200, 930, 0.7], i.t / (i.durata + 1), true), i.mondo),
    luce: (i) => soloSotto(luceFilm("ep03", "s23b", i.t / i.durata)),
    peso: true,
    terreno: true,
    inerzia: true,
    meteo: () => ({ vento: 0.06, nebbia: 0.25 }),
    attori,
  },
), { quanto: 0.3 });
