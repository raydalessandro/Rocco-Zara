// s08 · Come passa la sera (p.6): gli stessi sassi. Passa Cervara, e non si sente niente. Poi resta solo l'acqua.
import { MASSI, PIANO } from "../../../cel/luoghi/rivalba";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { balza, cervara, soloSotto } from "./comune";

const STRADA = [{ x: 1180, y: PIANO }, ...MASSI, { x: 5040, y: PIANO }, { x: 5420, y: PIANO }];
const salto = (i: Istante) => balza(i.t, STRADA, -1.2, 0.54, 0.34, 46, 1.25);
function attori(i: Istante): Attore[] {
  const s = salto(i);
  return [cervara(i, s.x, s.y, { ...s.posa, testaYaw: 1.15, coda: 0.2 }, { appoggia: s.appoggia })];
}
export const regia: Regia = recita(
  {
    luogo: "rivalba",
    fondale: fondaleFilm("ep03", "s08"),
    cielo: 3,
    mondoDa: 235,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra([2900, 930, 0.66], [3420, 930, 0.7], i.taglio.u, true), i.mondo),
    luce: (i) => soloSotto(luceFilm("ep03", "s08", i.t / i.durata)),
    peso: true,
    terreno: true,
    meteo: () => ({ vento: 0.12, nebbia: 0.15, luccichii: 0.7 }),
    attori,
  },
);
