// s17 · Si mosse (p.12): il rumore torna tutto insieme. Primo piano: la frase comincia, e lui è già fuori dal quadro. La
// camera resta un attimo sul posto vuoto.
import { cammina, fermo } from "../../../cel/cast/rocco/moto";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, rocco, tra } from "./comune";

const X = 3950;
function attori(i: Istante): Attore[] {
  // si muove mentre la narratrice lo sta ancora dicendo
  const via = dice(i, "L'argine—") + 1.1;
  const c = cammina(i.t, { da: via, durata: 5, passi: 16, yaw: -1.2 });
  const deciso = da(i, "L'argine—", 0.5, 0.6);
  const gira = rampa(i.t, via - 0.75, via + 0.05);
  return [
    rocco(i, X + c.dx * 1.12, 1330, {
      ...fermo(i.mondo, tra(-0.62, -1.2, gira)), ...c.posa, yaw: tra(-0.62, -1.2, gira), testaYaw: tra(-0.45, -1.15, gira), testaPitch: tra(0.1, 0.24, gira) + (c.posa.testaPitch ?? 0), collo: 26 * gira,
      gx: tra(-0.25, -0.5, gira), gy: 0, pena: 0.55 - 0.4 * deciso, sorriso: -0.25, pup: 0.46, orecchie: [0.15 + 0.35 * gira, 0.15 + 0.35 * gira],
    }, { scala: 1.12 }),
  ];
}
export const regia: Regia = popola(recita({
  ...FILM("s17"),
  luogo: "argine",
  mondoDa: 330,
  tagli: [{ fino: 99, primoPiano: false, fuoco: "figure" }],
  camera: (i) => respiro(camTra([X - 330, 740, 1.18], [X - 330, 730, 1.24], i.t / i.durata), i.mondo),
  meteo: () => ({ vento: 0.5, nebbia: 0.2, piena: 0.9 }),
  attori,
}, { vita: 0.5 }));
