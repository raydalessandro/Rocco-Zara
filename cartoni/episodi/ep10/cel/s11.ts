// s11 · La schiena si ricorda (p.11): vicini, senza vuoto. I segni dei pesi, da vicino; poi il suo occhio, dritto.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { POSE } from "../../../cel/cast/rocco/moto";
import { popola } from "../../../cel/vita";
import { EP10 } from "../copione";
import { POSTI, gira, rocco, tempi, zara, zolla } from "./comune";

const T = tempi(EP10, "s11");
const SCHIENA = T.su(1, "Su, ai palazzi") - 0.3;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const guarda = rampa(t, T.a(1) - 0.2, T.a(1) + 0.9);
  const mastica = i.bocca("elefantessa") > 0.02 ? 0 : 0.14 * (0.5 + 0.5 * Math.sin(t * 2.6)) * (1 - guarda);
  return [
    zolla(i, POSTI.zolla, 1300, { yaw: -0.9, testaYaw: lerp(-0.75, -0.92, guarda), collo: -0.4, testaPitch: 0.18, chiuso: 0.24 - 0.14 * guarda, gx: -0.45 * guarda, gy: lerp(0.7, 0.3, guarda), bocca: Math.max(mastica, i.bocca("elefantessa")), pup: lerp(0.46, 0.58, guarda), sorriso: 0.2 * guarda, felice: 0.15 * guarda, orecchie: [0.08, 0.08] }),
    // nel primo piano di lei gli altri due restano fuori: a metà sul bordo distraggono
    ...(i.taglio.n === 2 ? [] : [rocco(i, 1900, 1400, { ...POSE.seduto, yaw: 1, testaYaw: 0.9, testaPitch: -0.06, gx: 0.35, gy: -0.35, pup: 0.6, sorriso: 0.05 + 0.2 * guarda, pena: 0.35 }),
      zara(i, 1330, 1440, { yaw: 1.05, testaYaw: 1, testaPitch: -0.14, gx: 0.3, gy: -0.25, pup: 0.62 })]),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "anguicorte_mercato",
  mondoDa: 238,
  tagli: [{ fino: SCHIENA, primoPiano: false }, { fino: T.a(1) + 0.1, sfuma: 0.9, primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [2360, 830, 0.78], a: [2420, 800, 0.86], morbida: true },
    { da: [3300, 440, 1.55], a: [3520, 480, 1.7], morbida: true },
    { da: [2700, 470, 1.35], a: [2680, 460, 1.7], morbida: true },
  ]), i.mondo),
  meteo: () => ({ vento: 0.05, nebbia: 0.1 }),
  attori,
}, { vita: { zolla: 0.4 } }), { senza: ["fumo"] });
