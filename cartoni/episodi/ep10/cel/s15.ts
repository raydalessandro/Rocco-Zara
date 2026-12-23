// s15 · Quanto un corno (p.14): la punta del corno e la crepa, la stessa forma. Entra esatta. Il corno non è più da nascondere.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { BOCCA } from "../../../cel/luoghi/anguicorte_crepa";
import { POSE, colPunto, dove } from "../../../cel/cast/rocco/moto";
import { EP10 } from "../copione";
import { gira, rocco, tempi } from "./comune";

const T = tempi(EP10, "s15");
/** Il luogo è un primo piano della crepa: lui ci sta grande quanto il suo corno. */
const SCALA = 2.9;
const POSA = { ...POSE.inGinocchio, yaw: -1.35, testaYaw: -1.45, testaPitch: 0.8, pena: 0.2 };
/** La punta della crepa: il corno la riempie tutta, da qui fino alla base. */
const PUNTA = { x: BOCCA.x - 268, y: BOCCA.y - 124 };
/** Dov'è lui quando la punta è nella crepa: non si muove più da lì. */
const QUI = colPunto(PUNTA, POSA, "corno", SCALA);
const ENTRA = { da: T.su(0, "punta"), a: T.su(0, "esatta") + 0.2 };
const SALE = { da: T.su(1, "gli salì"), a: T.su(1, "fronte") + 0.6 };
function attori(i: Istante): Attore[] {
  const { t } = i;
  const su = 1 - rampa(t, ENTRA.da, ENTRA.a);
  // la testa scende: la punta fa la strada, e le zampe restano dove sono
  const posa = { ...POSA, testaPitch: POSA.testaPitch - 0.34 * su, collo: -34 * su };
  const caldo = rampa(t, SALE.da, SALE.a);
  const capisce = rampa(t, T.su(2, "pensò") - 0.6, T.su(2, "pensò") + 1);
  return [rocco(i, QUI.x, QUI.y, { ...posa, chiuso: 0.1 + 0.75 * caldo * (1 - capisce), gx: -0.2, gy: 0.5, pup: lerp(0.5, 0.64, capisce), sorriso: lerp(0, 0.45, Math.max(0.6 * caldo, capisce)), pena: 0.25 * (1 - caldo), orecchie: [0.25 - 0.3 * caldo, 0.25 - 0.3 * caldo] }, { scala: SCALA })];
}
const C = dove(POSA, "base", SCALA);
export const regia: Regia = gira(T, {
  luogo: "anguicorte_crepa",
  mondoDa: 305,
  tagli: [{ fino: T.su(0, "Accostò") + 0.9 }, { fino: T.su(1, "lo storto") + 0.6, sfuma: 0.8, primoPiano: false }, { fino: 99, sfuma: 0.8, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [2420, 1010, 0.62], a: [2360, 1050, 0.68], morbida: true },
    { da: [BOCCA.x + 40, BOCCA.y - 150, 1.2], a: [BOCCA.x + 20, BOCCA.y - 90, 1.55], morbida: true },
    { da: [QUI.x + C.x + 60, QUI.y + C.y - 190, 0.86], a: [QUI.x + C.x + 50, QUI.y + C.y - 200, 1], morbida: true },
  ]), i.mondo),
  // il tiepido, appena: sale con lui
  velo: (i) => ({ colore: "#ffb878", forza: 0.13 * rampa(i.t, ENTRA.a, SALE.a) }),
  meteo: () => ({ vento: 0 }),
  attori,
}, { vita: { rocco: 0.3 } });
