// s01b · I Massi del Consiglio (p.1): a pelo d'acqua, le pietre lisce una dopo l'altra, e la gente che ci passa accanto.
import { MASSI, PIANO } from "../../../cel/luoghi/rivalba";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { alPasso, lince, soloSotto, va } from "./comune";

function attori(i: Istante): Attore[] {
  const m = va(i.t, -1, 9, 900);
  return [lince(i, 8, MASSI[0].x + 10, MASSI[0].y, { yaw: -0.6, testaYaw: -0.75, piccola: 1 }, { scala: 0.62 }), lince(i, 5, 300 + m.d, PIANO, alPasso(m, 1.1)), lince(i, 11, MASSI[1].x + 30, MASSI[1].y, { yaw: 0.7, testaYaw: 0.9 })];
}
export const regia: Regia = popola(recita(
  {
    luogo: "rivalba",
    fondale: fondaleFilm("ep03", "s01b"),
    cielo: 4,
    mondoDa: 31,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra([1250, 960, 0.86], [2150, 1010, 0.98], i.t / (i.durata + 0.5), true), i.mondo),
    luce: (i) => soloSotto(luceFilm("ep03", "s01b", i.t / i.durata)),
    peso: true,
    terreno: true,
    meteo: () => ({ vento: 0.25, nebbia: 0.3, luccichii: 0.4 }),
    attori,
  },
));
