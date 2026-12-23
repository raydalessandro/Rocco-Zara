// s16 · Alla distanza giusta (p.10): la stessa inquadratura di s15. Zara si siede nel vuoto, guarda la pietra bagnata, parla senza
// voltarsi. Lui raddrizza la testa, piano, e solo allora ci si avvicina.
import { camTra, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { luceFilm } from "../../../film/colori";
import { alPasso, alla, detta, rocco, va, zara } from "./comune";
import { CAMERA, GIU, R } from "./s15";

/** Lei sul bordo della banchina, dove il muretto finisce: vicino, non attaccata. */
const Z = { x: 1130, y: 1262 };
const raddrizza = (i: Istante) => rampa(i.t, alla(i, "Era un conto") - 0.2, alla(i, "Era un conto") + 2.4);
function attori(i: Istante): Attore[] {
  const { t } = i;
  const m = va(t, 0, 2.6, 620);
  const siede = rampa(t, 2.7, 3.5);
  const parla = detta(i, "Rompere è dare");
  const lo = rampa(t, alla(i, "carezze") - 1.4, alla(i, "carezze") - 0.5);
  const su = raddrizza(i);
  const orecchio = rampa(t, parla.da + 0.4, parla.da + 1);
  return [
    zara(i, Z.x + 620 - m.d, Z.y, {
      ...alPasso(m, -1.15), inPiedi: 1 - siede,
      yaw: lerp(-1.15, 0.45, siede), testaYaw: lerp(lerp(-1, 0.3, siede), -0.35, lo), testaPitch: lerp(-0.05, 0.2, siede) - 0.22 * lo, gx: -0.4 * lo, gy: 0.5 * siede * (1 - lo), sorriso: 0.1 * lo,
    }),
    rocco(i, R.x, R.y, {
      ...GIU, testaYaw: lerp(GIU.testaYaw, -0.72, su), testaPitch: lerp(GIU.testaPitch + 0.08, 0.12, su), collo: lerp(GIU.collo + 12, 4, su), pena: lerp(0.9, 0.25, su), sorriso: lerp(-0.35, 0.12, su),
      gx: lerp(-0.2, 0.5, Math.max(orecchio * 0.6, lo)), gy: lerp(0.8, 0.05, su), orecchie: [lerp(0.7, 0.05, su), lerp(0.7, 0.1, Math.max(orecchio, su))],
    }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "conca_molo_rotto",
    fondale: "tardoPomeriggio",
    cielo: 1,
    mondoDa: 460,
    peso: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra([CAMERA.x, CAMERA.y, CAMERA.z], [1010, 820, 0.96], raddrizza(i), true), i.mondo),
    luce: (i) => luceFilm("ep05", "s16", i.t / i.durata),
    meteo: () => ({ vento: 0.12 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "capisce", su: "Conteranno", dopo: 0.8, forza: 0.6 }, { chi: "zara", gesto: "tenerezza", su: "carezze", dopo: 0 }] },
);
