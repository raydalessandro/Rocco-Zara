// s14 · Arrivò prima (p.11): l'argine basso, il nero sopra, i fuochi che tremano. Nel quadro fermo, uno schiocco: e la
// breccia è più larga.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro, scossa } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { FILM, dice, sta } from "./comune";

const colpo = (i: Istante) => dice(i, "Arrivò prima") - 0.25;
const S = { scala: 0.6 };
function attori(i: Istante): Attore[] {
  const u = i.t - colpo(i);
  const s = rampa(u, 0.05, 0.3);
  if (i.taglio.n) return [];
  return [
    sta(i, "capocava", 1, 2120, 1250, { yaw: 0.7, testaPitch: -0.2, sorpresa: s }, S),
    sta(i, "riccio", 2, 2260, 1262, { capo: 1, yaw: 0.8, ritti: s, sorpresa: s }, S),
    sta(i, "stambecco", 3, 3900, 1250, { yaw: -0.8, seme: 2, sorpresa: s }, S),
    sta(i, "giurato", 4, 4080, 1262, { yaw: -0.8, seme: 1, sorpresa: s }, S),
  ];
}
export const regia: Regia = recita({
  ...FILM("s14"),
  luogo: "argine",
  mondoDa: 270,
  tagli: [{ fino: 5.64, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    scossa(
      respiro(perTaglio(i, [{ da: [3060, 780, 0.7], a: [3060, 780, 0.7] }, { da: [3060, 930, 1.3], a: [3060, 940, 1.44] }]), i.mondo),
      i.t, colpo(i), 16, 0.9,
    ),
  meteo: (i) => ({ vento: 0.35, nebbia: 0.3, piena: 0.2 + 0.12 * rampa(i.t, 0, colpo(i)) + 0.3 * rampa(i.t, colpo(i), colpo(i) + 0.5) + 0.2 * rampa(i.t, colpo(i) + 0.8, i.durata) }),
  attori,
  cose: (i) => (i.t > colpo(i) && i.t < colpo(i) + 1.3 ? [{ tipo: "schegge", dati: { u: i.t - colpo(i), x: 2660, y: 1000 } }] : []),
});
