// s23 · Il danno è reso (p.14): lei e la gente da una parte, lui dall'altra. Lo spazio in mezzo non si chiude.
import { MOLO } from "../../../cel/luoghi/conca_molo_nuovo";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { SUL_MOLO, capocorda, detta, leonessa, muto, quadro, rocco, testa } from "./comune";

const L = { x: 2000, y: MOLO.piedi + 12 };
const R = { x: 3560, y: SUL_MOLO };
function attori(i: Istante): Attore[] {
  const { t } = i;
  const no = detta(i, "Reso non è giurato");
  const aspetta = rampa(t, 1, 2);
  const capito = rampa(t, no.a - 0.3, no.a + 0.7);
  return [
    muto(i, 1330, MOLO.piedi, { seme: 1, yaw: 0.9 }),
    muto(i, 1500, MOLO.piedi + 8, { seme: 3, yaw: 0.85 }),
    capocorda(i, 1610, MOLO.piedi + 16, { ritta: 1, yaw: 0.7, testaPitch: 0.15 * capito }),
    leonessa(i, L.x, L.y, { inPiedi: 1, yaw: 0.85, testaYaw: 0.8, testaPitch: lerp(0, 0.05, capito), gx: 0.3 }),
    rocco(i, R.x, R.y, {
      testaYaw: -0.8, testaPitch: lerp(0.02, 0.26, capito), collo: lerp(-10 * aspetta, 24, capito), gx: -0.35, gy: lerp(-0.1, 0.65, capito), pup: lerp(0.6, 0.5, capito), sorriso: lerp(0.3 * aspetta, -0.12, capito), pena: 0.65 * capito, orecchie: [0.55 * capito, 0.55 * capito],
    }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "conca_molo_nuovo",
    fondale: "tardoPomeriggio",
    cielo: 2,
    mondoDa: 700,
    peso: true,
    terreno: true,
    tagli: [{ fino: 2.4, primoPiano: false }, { fino: 4.2, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2720, 900, 0.7], a: [2720, 900, 0.7] }, quadro("orgoglio", [testa("leonessa", L.x, L.y, { dx: 200 })], { verso: 1, davanti: 0.6, testa: 0.36, su: 0.4 }), { da: [2740, 890, 0.7], a: [2740, 890, 0.67], morbida: true }]), i.mondo),
    luce: (i) => luceFilm("ep05", "s23", i.t / i.durata),
    meteo: () => ({ vento: 0.12 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "malinconia", su: "Reso non è giurato", dopo: 0.9 }] },
), { quanto: 0.4 });
