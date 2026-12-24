// s08 · Una (p.8): la neve trema. Arriva basso, tutto insieme. Bianco. Quando la neve scende, Rocco è ancora lì, un palmo più indietro.
import { incassa } from "../../../cel/cast/rocco/moto";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { respiro, scossa } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { ASPETTA, RX, URTO_X, Y, bianco, carica, davanti, lui, rocco } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s08");
export const URTO = T.quando("Rocco tenne") - 2.3;
const PARTE = Math.min(T.fine("Una") + 0.1, URTO - 1.9);

function attori(i: Istante): Attore[] {
  const { t } = i;
  const c = carica(t, { da: PARTE, urto: URTO });
  const u = incassa(t, { da: URTO, forza: 0.8, yaw: 1.2 });
  const dopo = rampa(t, URTO + 1.4, URTO + 2.6);
  const cane = t < URTO + 0.35
    ? lui(i, c.x, Y, { ...c.posa, testaPitch: 0.1 })
    : lui(i, URTO_X + 420, Y, { yaw: -1.1, testaPitch: lerp(0.2, 0.02, dopo), carica: 0.4 * (1 - dopo) });
  return [
    cane,
    rocco(i, RX + u.dx, Y, { ...ASPETTA, ...u.posa, testaYaw: lerp(0.62, 0.8, dopo), testaPitch: 0.24 - 0.12 * dopo + (u.posa.testaPitch ?? 0), chiuso: 0.9 * rampa(t, URTO - 0.2, URTO - 0.05) * (1 - rampa(t, URTO + 1.8, URTO + 2.4)), resp: (1 + dopo) * Math.sin(t * 2.6) }),
  ];
}
function cose(i: Istante): Cosa[] {
  const { t } = i;
  const respira = t > URTO + 2.4 ? [davanti("fiato", { x: RX + 470, y: Y - 420, u: ((t - URTO - 2.4) % 2.6) / 2, verso: 1 }), davanti("fiato", { x: URTO_X - 105, y: Y - 465, u: ((t - URTO - 1.1) % 2.6) / 2, verso: -1 })] : [];
  return [davanti("sbuffo", { x: URTO_X - 250, y: Y + 40, u: t - URTO, grande: 1.5, verso: 0 }), ...respira];
}
export const regia: Regia = recita(
  {
    luogo: "valico",
    fondale: fondaleFilm("ep12", "s08"),
    cielo: 2,
    mondoDa: 965,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    // al bianco la camera non si muove: la neve trema, e basta
    camera: (i) => scossa(respiro({ x: RX + 300, y: 930, z: 0.76 }, i.mondo), i.t, URTO, 14),
    luce: (i) => luceFilm("ep12", "s08", i.t / i.durata),
    meteo: () => ({ vento: 0.12 }),
    velo: (i) => bianco(i.t, URTO, 0.7, 1.7),
    attori,
    cose,
  },
  {},
);
